/*!
 * Copyright © 2005-2025 Hyland Software, Inc. and its affiliates. All rights reserved.
 *
 * Alfresco Example Content Application
 *
 * This file is part of the Alfresco Example Content Application.
 * If the software was purchased under a paid Alfresco license, the terms of
 * the paid license agreement will prevail. Otherwise, the software is
 * provided under the following open source license terms:
 *
 * The Alfresco Example Content Application is free software: you can redistribute it and/or modify
 * it under the terms of the GNU Lesser General Public License as published by
 * the Free Software Foundation, either version 3 of the License, or
 * (at your option) any later version.
 *
 * The Alfresco Example Content Application is distributed in the hope that it will be useful,
 * but WITHOUT ANY WARRANTY; without even the implied warranty of
 * MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE. See the
 * GNU Lesser General Public License for more details.
 *
 * You should have received a copy of the GNU Lesser General Public License
 * from Hyland Software. If not, see <http://www.gnu.org/licenses/>.
 */

/*!
 * Copyright © 2005-2025 Hyland Software, Inc. and its affiliates. All rights reserved.
 * ...
 */
import { Component, OnInit, OnDestroy, AfterViewInit, ViewEncapsulation, inject, Renderer2, ElementRef, NgZone } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { CommonModule, Location } from '@angular/common';
import { TranslatePipe } from '@ngx-translate/core';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ContentActionRef } from '@alfresco/adf-extensions';
import { PageComponent, PageLayoutComponent, ToolbarComponent, ContentApiService, GenericErrorComponent } from '@alfresco/aca-shared';
import { BreadcrumbComponent, ContentService } from '@alfresco/adf-content-services';
import { PreviewComponent } from '@alfresco/aca-content/viewer';
import { NodeEntry, PathElement } from '@alfresco/js-api';
import { NavigateToFolder, SetSelectedNodesAction } from '@alfresco/aca-shared/store';
import { CommentsTabComponent } from '../info-drawer/comments-tab/comments-tab.component';
import { MetadataTabComponent } from '../info-drawer/metadata-tab/metadata-tab.component';

@Component({
  standalone: true,
  imports: [
    CommonModule,
    TranslatePipe,
    MatProgressBarModule,
    MatButtonModule,
    MatIconModule,
    PageLayoutComponent,
    ToolbarComponent,
    BreadcrumbComponent,
    GenericErrorComponent,
    PreviewComponent,
    CommentsTabComponent,
    MetadataTabComponent
  ],
  selector: 'app-dd-document-details',
  templateUrl: './dd-document-details.component.html',
  styleUrls: ['./dd-document-details.component.scss'],
  encapsulation: ViewEncapsulation.None
})
export class DdDocumentDetailsComponent extends PageComponent implements OnInit, OnDestroy, AfterViewInit {
  private readonly route = inject(ActivatedRoute);
  private readonly contentApi = inject(ContentApiService);
  private readonly contentService = inject(ContentService);

  nodeId: string;
  isLoading = true;
  hasError = false;
  errorTranslationKey: string;
  nodeIcon: string;
  documentDetailsActions: ContentActionRef[] = [];
  actionsExpanded = true;
  propertiesExpanded = true;

  private readonly renderer = inject(Renderer2);
  private readonly el = inject(ElementRef);
  private readonly ngZone = inject(NgZone);
  private toolbarObserver: MutationObserver | null = null;

  private readonly location = inject(Location);

  toggleActions(): void {
    this.actionsExpanded = !this.actionsExpanded;
  }

  toggleProperties(): void {
    this.propertiesExpanded = !this.propertiesExpanded;
  }

  goBack(): void {
    this.location.back();
  }
  ngOnInit(): void {
    super.ngOnInit();

    this.extensions
      .getAllowedDocumentDetailsActions()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((actions) => (this.documentDetailsActions = actions));

    this.route.params.subscribe((params) => {
      this.isLoading = true;
      this.hasError = false;
      this.nodeId = params.nodeId;

      this.contentApi.getNode(this.nodeId).subscribe({
        next: (node) => {
          this.node = node.entry;
          this.nodeIcon = this.contentService.getNodeIcon(this.node);
          this.isLoading = false;
          this.store.dispatch(new SetSelectedNodesAction([{ entry: this.node }]));
        },
        error: (error) => {
          this.isLoading = false;
          this.onError(error?.status);
        }
      });
    });
  }

  onError(status: number) {
    this.hasError = true;
    this.errorTranslationKey = status === 403 ? 'APP.MESSAGES.ERRORS.NOT_AUTHORIZED' : 'APP.MESSAGES.ERRORS.GENERIC';
  }

  onBreadcrumbNavigate(path: PathElement) {
    this.store.dispatch(new NavigateToFolder({ entry: path } as NodeEntry));
  }

  ngAfterViewInit(): void {
    this.ngZone.runOutsideAngular(() => {
      this.moveToolbarOutsideCard('.adf-pdf-viewer__toolbar');
      this.moveToolbarOutsideCard('.adf-image-viewer__toolbar');

      this.toolbarObserver = new MutationObserver(() => {
        this.moveToolbarOutsideCard('.adf-pdf-viewer__toolbar');
        this.moveToolbarOutsideCard('.adf-image-viewer__toolbar');
      });

      const hostEl = this.el.nativeElement;
      this.toolbarObserver.observe(hostEl, { childList: true, subtree: true });
    });
  }

  private moveToolbarOutsideCard(selector: string): void {
    const hostEl = this.el.nativeElement;
    const toolbar = hostEl.querySelector(selector);
    const previewerCard = hostEl.querySelector('.previewer-card');

    if (toolbar && previewerCard && !toolbar.classList.contains('app-toolbar-moved')) {
      const parent = previewerCard.parentNode;
      parent.insertBefore(toolbar, previewerCard);
      this.renderer.addClass(toolbar, 'app-toolbar-moved');
    }
  }

  ngOnDestroy(): void {
    if (this.toolbarObserver) {
      this.toolbarObserver.disconnect();
    }
    this.store.dispatch(new SetSelectedNodesAction([]));
    super.ngOnDestroy();
  }
}
