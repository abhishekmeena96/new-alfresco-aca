# Document Details Header Rebuild

## Steps (execute in order)

### Step 1: `app.extensions.json` — remove `!app.navigation.isDetails` from `app.viewer.infoDrawer`

**File:** `projects/aca-content/assets/app.extensions.json`
**Lines:** 1359-1372

Change:
```json
{
  "id": "app.viewer.infoDrawer",
  "type": "custom",
  "order": 500,
  "component": "app.toolbar.toggleInfoDrawer",
  "rules": {
    "visible": [
      "app.selection.notEmpty",
      "!app.navigation.isLibraries",
      "!app.navigation.isTrashcan",
      "!app.navigation.isDetails"
    ]
  }
}
```

To (remove the `"!app.navigation.isDetails"` line):
```json
{
  "id": "app.viewer.infoDrawer",
  "type": "custom",
  "order": 500,
  "component": "app.toolbar.toggleInfoDrawer",
  "rules": {
    "visible": [
      "app.selection.notEmpty",
      "!app.navigation.isLibraries",
      "!app.navigation.isTrashcan"
    ]
  }
}
```

---

### Step 2: `document-details.component.ts` — inject AppExtensionService, remove download(), add viewer toolbar actions

**File:** `projects/aca-content/src/lib/components/document-details/document-details.component.ts`

Changes needed:

**a) Add import:**
```typescript
import { AppExtensionService, ToolbarComponent } from '@alfresco/aca-shared';
import { ContentActionRef } from '@alfresco/adf-extensions';
```

**b) Add to imports array in @Component:**
```typescript
ToolbarComponent
```

**c) Inject AppExtensionService:**
```typescript
private readonly extensions = inject(AppExtensionService);
```

**d) Add property:**
```typescript
headerActions: Array<ContentActionRef> = [];
```

**e) In `ngOnInit()`, after `loadNode()` call, add subscription:**
```typescript
this.extensions.getViewerToolbarActions().subscribe((actions) => {
  this.headerActions = actions;
});
```

**f) Remove these imports (no longer needed):**
```typescript
DeleteNodesAction,
DownloadNodesAction,
ManagePermissionsAction,
MoveNodesAction,
CopyNodesAction,
ManageAspectsAction,
EditOfflineAction
```

Wait — EditOfflineAction was already removed earlier. So remove:
```typescript
DeleteNodesAction,
DownloadNodesAction,
ManagePermissionsAction,
MoveNodesAction,
CopyNodesAction,
ManageAspectsAction,
```

**g) Remove these method handlers:**
- `download()` (lines 153-155)
- `editOffline()` (lines 168-170)
- `move()` (lines 192-194)
- `copy()` (lines 196-198)
- `delete()` (lines 200-202)
- `changeOwner()` (lines 204-206)
- `managePermissions()` (lines 208-210)
- `manageAspects()` (lines 212-214)

**h) Remove unused injection:**
- `ContentManagementService` (line 84)
- `NotificationService` (line 82)

Wait, is `ContentManagementService` used anywhere else? Let me check... `onUploadVersion()` uses `this.contentManagementService.versionUpdateDialog(...)` at line 181. So keep `ContentManagementService`.

And `NotificationService` is used in `copyShareLink()` at line 219. So keep it.

**i) Remove unused imports:**
After removing the action handlers, check which imports are still needed:
- `ContentUrlService` — still used in `viewInBrowser()`
- `Store` — still used for `SetSelectedNodesAction`, `AddFavoriteAction`, `RemoveFavoriteAction`
- `ContentManagementService` — still used in `onUploadVersion()`
- `NotificationService` — still used in `copyShareLink()`

**j) Remove `@ViewChild('versionUploadInput')`** — keep it, still used in `triggerUploadVersion()`

---

### Step 3: `document-details.component.html` — remove download button, add toolbar to header right side

**File:** `projects/aca-content/src/lib/components/document-details/document-details.component.html`

**a) Remove the Download button (lines 43-48):**
```html
<div class="header-actions">
  <button mat-raised-button color="primary" (click)="download()" title="Download file">
    <mat-icon>get_app</mat-icon>
    Download
  </button>
</div>
```

**b) Add toolbar to the header right side, replacing the removed block:**
```html
<div class="header-actions">
  <aca-toolbar [items]="headerActions" />
</div>
```

---

### Step 4: `document-details.component.scss` — layout adjustments

**File:** `projects/aca-content/src/lib/components/document-details/document-details.component.scss`

**a) Update `.aca-document-details-header` to use flexbox with space-between:**
```scss
.aca-document-details-header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 16px;
  padding: 16px 24px;
}
```

**b) Add styling for the header toolbar area:**
```scss
.header-actions {
  display: flex;
  align-items: center;
  flex-shrink: 0;
  padding-top: 4px;
}
```

**c) Style the aca-toolbar inside header-actions:**
```scss
.header-actions aca-toolbar {
  .aca-toolbar {
    height: 40px;
    background: transparent;
  }
}
```

**d) Adjust back button and title area for new spacing:**
```scss
.back-button {
  margin-top: 2px;
}
```

**e) Remove old `.document-meta-row` margin if needed:**
Keep existing styles — only adjust the header section.

---

### Step 5: Import confirmation

Verify `ToolbarComponent` is exported from `@alfresco/aca-shared`. If not, check the correct path.

---

## Files to modify

1. `projects/aca-content/assets/app.extensions.json`
2. `projects/aca-content/src/lib/components/document-details/document-details.component.ts`
3. `projects/aca-content/src/lib/components/document-details/document-details.component.html`
4. `projects/aca-content/src/lib/components/document-details/document-details.component.scss`

## Files to read first (to confirm current state)

- `projects/aca-content/src/lib/components/document-details/document-details.component.ts`
- `projects/aca-content/src/lib/components/document-details/document-details.component.html`
- `projects/aca-content/src/lib/components/document-details/document-details.component.scss`

## Verification

After changes, run `npm run build` or `ng build` to check for compilation errors.
