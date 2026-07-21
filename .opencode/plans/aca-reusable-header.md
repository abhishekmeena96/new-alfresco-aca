# Plan: Use ACA Standard Header Pattern

## Goal

Replace the custom `.aca-document-details-header` with ACA's standard `.aca-header-container` + `.aca-page-layout-header` pattern. Fit the 3-row content (breadcrumb, title, meta) inside the standard 56px header with small text.

---

## Files to Change

Only 2 files:
1. `projects/aca-content/src/lib/components/document-details/document-details.component.html`
2. `projects/aca-content/src/lib/components/document-details/document-details.component.scss`

---

## Step 1: HTML — Restructure header

**Current:**
```html
<div class="aca-page-layout-header">
  <div class="aca-document-details-header">    <!-- custom -->
    <button class="back-button">←</button>
    <div class="header-title-container">       <!-- custom -->
      <div class="breadcrumb-nav">...</div>
      <div class="document-title-row">...</div>
      <div class="document-meta-row">...</div>
    </div>
  </div>
</div>
```

**Change to:**
```html
<div class="aca-page-layout-header">
  <div class="aca-header-container">
    <button mat-icon-button class="back-button" (click)="goBack()" title="Go Back">
      <mat-icon>arrow_back</mat-icon>
    </button>
    <div class="header-content">
      <div class="breadcrumb-nav">
        <span class="root-breadcrumb" (click)="navigateToParent()">Documents</span>
        <mat-icon class="separator-icon">chevron_right</mat-icon>
        <span class="current-document">{{ node.name }}</span>
      </div>
      <div class="document-title-row">
        <mat-icon class="doc-icon">insert_drive_file</mat-icon>
        <span class="document-name">{{ node.name }}</span>
        <span class="version-badge" *ngIf="node.properties && node.properties['cm:versionLabel']">
          {{ node.properties['cm:versionLabel'] }}
        </span>
      </div>
      <div class="document-meta-row">
        <span>Modified by <strong>{{ node.modifiedByUser?.displayName || node.modifiedByUser?.id }}</strong> on {{ node.modifiedAt | date:'medium' }}</span>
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
</div>
```

Key changes:
- Remove `<div class="aca-document-details-header">` wrapper
- Replace with `<div class="aca-header-container">` (ACA standard class)
- Rename `.header-title-container` to `.header-content`
- Keep all inner content (back button, breadcrumb, title, meta) the same

---

## Step 2: CSS — Remove custom header, add minimal overrides

**Remove all existing `.aca-document-details-header` CSS block** (currently lines 30-167 in the file).

**Remove `.aca-page-layout .aca-content-header` override** (currently lines 30-32).

**Add new minimal CSS:**

```scss
app-document-details {
  .aca-header-container {
    flex-direction: column;
    align-items: stretch;
    row-gap: 1px;
    padding: 4px 0;
  }

  .aca-header-container .back-button {
    position: absolute;
    left: -8px;
    top: 50%;
    transform: translateY(-50%);
  }

  .header-content {
    display: flex;
    flex-direction: column;
    row-gap: 1px;
    padding-left: 40px;
  }

  .breadcrumb-nav {
    display: flex;
    align-items: center;
    font-size: 11px;
    color: var(--theme-text-muted-color, #757575);
    gap: 2px;

    .root-breadcrumb {
      cursor: pointer;
      color: var(--theme-primary-color, #2196f3);
      &:hover { text-decoration: underline; }
    }
    .separator-icon {
      font-size: 14px; width: 14px; height: 14px;
    }
    .current-document {
      white-space: nowrap; overflow: hidden; text-overflow: ellipsis; max-width: 200px;
    }
  }

  .document-title-row {
    display: flex;
    align-items: center;
    gap: 6px;
    font-size: 14px;

    .doc-icon { font-size: 18px; width: 18px; height: 18px; color: var(--theme-primary-color, #2196f3); }
    .document-name { font-weight: 600; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .version-badge {
      background: var(--theme-primary-color-light, #e3f2fd); color: var(--theme-primary-color, #1976d2);
      padding: 1px 6px; font-size: 10px; font-weight: 700; border-radius: 3px;
    }
  }

  .document-meta-row {
    display: flex;
    align-items: center;
    font-size: 11px;
    color: var(--theme-text-muted-color, #757575);
    gap: 6px;
    line-height: 1.3;

    .meta-separator { color: var(--theme-border-color, #e0e0e0); }
    .rating-button {
      height: 20px; line-height: 20px; padding: 0 4px; display: flex; align-items: center; gap: 2px;
      mat-icon { font-size: 14px; width: 14px; height: 14px; }
      .count { font-size: 11px; }
    }
    .favorite-button {
      width: 20px; height: 20px; line-height: 20px;
      mat-icon { font-size: 16px; width: 16px; height: 16px; }
    }
  }
}
```

---

## Step 3: Update `.aca-content-header` height

The `.aca-content-header` has `height: 56px`. Our content with small text should fit, but it's tight. 

Calculate:
- Header container padding: 4px top + 4px bottom = 8px
- Breadcrumb: ~14px (11px font + 3px line-height)
- Gap: 1px
- Title row: ~20px (14px font + 6px)
- Gap: 1px
- Meta row: ~16px (11px font + 5px)
- **Total: ~50px** — fits in 56px ✓

If it doesn't fit visually, change to `height: 64px` or `height: auto`.

**Final CSS addition (after existing `.aca-page-layout-content` block):**

```scss
  .aca-page-layout .aca-content-header {
    height: auto;
    min-height: 56px;
  }
```

---

## Summary

| File | What |
|---|---|
| `document-details.component.html` | Replace `.aca-document-details-header` with `.aca-header-container`, rename wrapper class |
| `document-details.component.scss` | Remove all `.aca-document-details-header` CSS block, add compact `.aca-header-container` overrides, add height override for `.aca-content-header` |

No changes to TS, no changes to widget/preview, no changes to any other file.

The header will visually match other ACA pages: same container, same layout structure, just with 3 compact rows inside instead of a single h1.
