# ACA Header Architecture and Dynamic Loading Analysis

This document provides a comprehensive overview of how headers function within the Alfresco Content Application (ACA), including both the **Global App Header (Sidenav Header)** and **Page-Specific Headers**, the dynamic extension system that powers them, and a data-flow diagram.

---

## 1. Architecture Flow Diagram

![ACA Header Architecture Diagram](/home/abhishek/aca/docs/abhishek/aca_header_architecture_diagram.jpg)

The following diagram illustrates how the header configuration is dynamically loaded, processed by services, and rendered as components on the screen.

```mermaid
graph TD
    %% Configuration layer
    subgraph Config [Configuration Layer]
        A["app.extensions.json<br>(features.header array)"]
    end

    %% Service and Logic layer
    subgraph Services [Service & Logic Layer]
        B["AppExtensionService<br>(app.extension.service.ts)"]
        C["Rule Evaluators<br>(visibility & disabled state)"]
        D["ContentServiceExtensionModule<br>(aca-content.module.ts)"]
    end

    %% Presentation layer
    subgraph UI [Presentation & UI Layer]
        E["SidenavHeaderComponent<br>(sidenav-header.component.ts)"]
        F["ToolbarComponent<br>(aca-toolbar)"]
        G["ToolbarActionComponent<br>(aca-toolbar-action)"]
    end

    %% Dynamic instantiation
    subgraph DynamicComponents [Resolved Dynamic Components]
        H1["NotificationHistoryComponent<br>(app.notification-center)"]
        H2["UserMenuComponent<br>(app.user.menu)"]
        H3["UserInfoComponent<br>(app.user)"]
        H4["LogoutComponent<br>(app.logout)"]
    end

    %% Connections
    A -->|1. Load JSON Config| B
    B -->|2. Evaluate Rules| C
    D -->|3. Register ID-to-Component Mapping| G
    E -->|4. Subscribe to getHeaderActions()| B
    E -->|5. Pass actions to| F
    F -->|6. Render each item| G
    G -->|7. adf-dynamic-component| H1
    G -->|7. adf-dynamic-component| H2
    H2 -->|Renders Sub-items| H3
    H2 -->|Renders Sub-items| H4
```

---

## 2. Header Categories

ACA implements two distinct types of headers:

### A. Global App Header (Sidenav Header)
* **Description**: Embedded at the top of the expandable navigation sidebar (`aca-sidenav`).
* **Dynamic Behavior**: Reads its actions from the `header` section in the extension JSON files, which is dynamically loaded and filtered by the user's permissions and rules.
* **Responsible Component**: [SidenavHeaderComponent](file:///home/abhishek/aca/projects/aca-content/src/lib/components/sidenav/components/sidenav-header.component.ts)

### B. Page-Specific Header
* **Description**: Shows at the top of individual content panels (e.g. personal files, shared files, search results). It often contains local search bars, action buttons, or breadcrumbs.
* **Dynamic Behavior**: Implemented using Angular content projection (`<ng-content>`) to allow each routing view to project its own header actions and title.
* **Responsible Component**: [PageLayoutComponent](file:///home/abhishek/aca/projects/aca-shared/src/lib/components/page-layout/page-layout.component.ts)

---

## 3. Detailed Component & File Registry

Below is the complete list of files and components involved in the header rendering and value flow:

### Configuration Files
* **[app.extensions.json](file:///home/abhishek/aca/projects/aca-content/assets/app.extensions.json)**:
  Defines the `"features.header"` configuration list, including component mappings (e.g. `app.notification-center`, `app.user.menu`), display orders, custom item rules, and sub-menu structures.

### Module Configuration
* **[aca-content.module.ts](file:///home/abhishek/aca/projects/aca-content/src/lib/aca-content.module.ts)**:
  Registers mapping strings to actual Angular components via `provideExtensions()` (e.g. mapping `'app.notification-center'` to `NotificationHistoryComponent` from ADF).

### Services
* **[app.extension.service.ts](file:///home/abhishek/aca/projects/aca-shared/src/lib/services/app.extension.service.ts)**:
  Implements [getHeaderActions()](file:///home/abhishek/aca/projects/aca-shared/src/lib/services/app.extension.service.ts#L459-L480). It processes the configuration, filters out components whose visibility rule returns false, sorts items by `order`, and sets the disabled state based on active rules.

### Sidenav Header Components
* **[sidenav-header.component.ts](file:///home/abhishek/aca/projects/aca-content/src/lib/components/sidenav/components/sidenav-header.component.ts)**:
  Retrieves header actions from the extension service on initialization (`ngOnInit`) and exposes them to the template.
* **[sidenav-header.component.html](file:///home/abhishek/aca/projects/aca-content/src/lib/components/sidenav/components/sidenav-header.component.html)**:
  Renders the logo, application name, and binds the header actions to the dynamic `<aca-toolbar>`.

### Toolbar Components
* **[toolbar.component.ts](file:///home/abhishek/aca/projects/aca-shared/src/lib/components/toolbar/toolbar.component.ts)** / **[toolbar.component.html](file:///home/abhishek/aca/projects/aca-shared/src/lib/components/toolbar/toolbar.component.html)**:
  Receives actions list and loops through them using `<aca-toolbar-action>`.
* **[toolbar-action.component.ts](file:///home/abhishek/aca/projects/aca-shared/src/lib/components/toolbar/toolbar-action/toolbar-action.component.ts)** / **[toolbar-action.component.html](file:///home/abhishek/aca/projects/aca-shared/src/lib/components/toolbar/toolbar-action/toolbar-action.component.html)**:
  Renders action items dynamically according to their types (`'default'`, `'button'`, `'separator'`, `'menu'`, or `'custom'`). If type is `'custom'`, it delegates to `<adf-dynamic-component>` using the configured component ID.

### Projected Page Layout Header Components
* **[page-layout.component.ts](file:///home/abhishek/aca/projects/aca-shared/src/lib/components/page-layout/page-layout.component.ts)** / **[page-layout.component.html](file:///home/abhishek/aca/projects/aca-shared/src/lib/components/page-layout/page-layout.component.html)**:
  Implements the page layout container, projecting header elements via `<ng-content select=".aca-page-layout-header, aca-page-layout-header" />`.
* **[page-layout-header.component.ts](file:///home/abhishek/aca/projects/aca-shared/src/lib/components/page-layout/page-layout-header.component.ts)**:
  Host class wrapper targeting header layout classes.

---

## 4. How Values & Configurations Flow

1. **Initialization**: On application start, the Angular app configuration registers extensions and routes via `provideShellRoutes` and `provideExtensions` inside [app.config.ts](file:///home/abhishek/aca/app/src/app/app.config.ts).
2. **Loading Configuration**: The extension loader reads the `"header"` section inside [app.extensions.json](file:///home/abhishek/aca/projects/aca-content/assets/app.extensions.json) and registers it in `AppExtensionService`.
3. **Retrieval and Filtering**: When `SidenavHeaderComponent` initializes, it subscribes to [getHeaderActions()](file:///home/abhishek/aca/projects/aca-shared/src/lib/services/app.extension.service.ts#L459-L480). The service resolves rule statuses (e.g. checking SSO or ACS compatibility) and returns only valid, visible actions.
4. **Rendering**:
   - The actions array is passed down to `ToolbarComponent` (`<aca-toolbar>`).
   - `ToolbarComponent` instantiates `ToolbarActionComponent` for each action.
   - For custom component items (like `'app.notification-center'`), the Angular ADF extensions engine maps the identifier to its registered class (`NotificationHistoryComponent`) and instantiates it dynamically using `<adf-dynamic-component>`.
