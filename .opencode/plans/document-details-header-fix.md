# DocumentDetailsComponent Header Fix - Phase 1

## Goal
Refactor header to use standard ACA layout pattern, removing custom nested structure.

## File To Edit
`projects/aca-content/src/lib/components/document-details/document-details.component.html`

## Current Header (Lines 2-31)

```html
<div class="aca-page-layout-header">
  <div class="aca-header-container">
    <div class="header-left">                       <!-- REMOVE: not standard -->
      <adf-breadcrumb [root]="title" [folderNode]="node" (navigate)="onBreadcrumbNavigate($event)" />

      <div class="title-toolbar-row">               <!-- REMOVE: not standard -->
        <div class="title-info">                    <!-- REMOVE: not standard -->
          <span class="document-name">{{ node.name }}</span>
        </div>
        <aca-toolbar [items]="actions" />
      </div>

      <!-- metadata row with like/favorite -->
    </div>
  </div>
</div>
```

## Target Header

```html
<div class="aca-page-layout-header">
  <div class="aca-header-container">
    <adf-breadcrumb
      class="aca-breadcrumb"
      [root]="title"
      [folderNode]="node"
      (navigate)="onBreadcrumbNavigate($event)" />
    <aca-toolbar [items]="actions" />

    <div class="document-meta-row">
      <span class="document-name">{{ node.name }}</span>
      <span class="meta-separator">|</span>
      <span>Modified by {{ node.modifiedByUser?.displayName || node.modifiedByUser?.id }} on {{ node.modifiedAt | date }}</span>
      <span class="meta-separator">|</span>
      <button mat-button class="rating-button" (click)="toggleLike()">
        <mat-icon [color]="isLiked ? 'accent' : 'default'">thumb_up</mat-icon>
        <span class="count">{{ likeCount }}</span>
      </button>
      <span class="meta-separator">|</span>
      <button mat-icon-button class="favorite-button" (click)="toggleFavorite()" title="Toggle Favorite">
        <mat-icon [color]="isFavorite ? 'warn' : 'default'">{{ isFavorite ? 'star' : 'star_border' }}</mat-icon>
      </button>
    </div>
  </div>
</div>
```

## What Changes
1. Remove `div.header-left` wrapper
2. Remove `div.title-toolbar-row` wrapper
3. Remove `div.title-info` wrapper
4. Add `class="aca-breadcrumb"` to breadcrumb (matches FilesComponent)
5. Flatten structure: breadcrumb + toolbar + metadata row sit directly under `aca-header-container`
6. Like and favorite buttons kept in metadata row

## What Does Not Change
- `<aca-page-layout>` wrapper
- `actions` binding (already wired from PageComponent)
- `onBreadcrumbNavigate` binding
- Content area (lines 33-143)

## Files Affected
- [x] `document-details.component.html` - header restructure
- [] `document-details.component.scss` - clean up `.header-left`, `.title-toolbar-row`, `.title-info` styles
- [] `document-details.component.ts` - no changes needed (methods stay same)

## Exact Code To Apply

### `document-details.component.html` (Lines 2-31)

**REPLACE** lines 2-31 with:
```html
  <div class="aca-page-layout-header">
    <div class="aca-header-container">
      <adf-breadcrumb
        class="aca-breadcrumb"
        [root]="title"
        [folderNode]="node"
        (navigate)="onBreadcrumbNavigate($event)"
      />
      <aca-toolbar [items]="actions"></aca-toolbar>

      <div class="document-meta-row">
        <span class="document-name">{{ node.name }}</span>
        <span class="meta-separator">|</span>
        <span>Modified by {{ node.modifiedByUser?.displayName || node.modifiedByUser?.id }} on {{ node.modifiedAt | date }}</span>
        <span class="meta-separator">|</span>
        <button mat-button class="rating-button" (click)="toggleLike()">
          <mat-icon [color]="isLiked ? 'accent' : 'default'">thumb_up</mat-icon>
          <span class="count">{{ likeCount }}</span>
        </button>
        <span class="meta-separator">|</span>
        <button mat-icon-button class="favorite-button" (click)="toggleFavorite()" title="Toggle Favorite">
          <mat-icon [color]="isFavorite ? 'warn' : 'default'">{{ isFavorite ? 'star' : 'star_border' }}</mat-icon>
        </button>
      </div>
    </div>
  </div>
```

### `document-details.component.scss`
**REMOVE** these old selectors (no longer needed):
```scss
.header-left { ... }
.title-toolbar-row { ... }
.title-info { ... }
```

### `document-details.component.ts`
**NO CHANGES** — all methods (`toggleLike`, `toggleFavorite`, `loadNode`, etc.) remain the same.

## Next Steps
Phase 2: Restructure content area (preview, comments, right panel widgets)
