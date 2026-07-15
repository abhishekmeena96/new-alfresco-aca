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

// ── Custom ─────────────────────────────────────────
// Workflow domain models — ADF does not provide any
// workflow initiation interfaces or types.
// Inspired by: model patterns in aca-shared/src/lib/models/
//              (ExtensionRoute, Badge, ViewerRules) which
//              use readonly properties and plain interfaces.
// ── Reuse ──────────────────────────────────────────
// Person type from @alfresco/js-api — same type used by
// UserSelectionComponent in ChangeOwnerDialogComponent.
// ────────────────────────────────────────────────────

import { Person } from '@alfresco/js-api';

export interface WorkflowStartEvent {
  readonly reviewers: Person[];
  readonly approver: Person | null;
}
