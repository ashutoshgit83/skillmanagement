using { com.bosch.skilltracker as db } from '../db/schema';
using from './annotations';
using from './annotations-analytics';

// ============================================================
// Admin Service: Full CRUD for Skill Management (List Report + Object Page)
// ============================================================
service SkillAdminService @(path: '/odata/v4/skill-admin') {

  @odata.draft.enabled
  entity Associates as projection on db.Associates;

  @odata.draft.enabled
  entity SkillCategories as projection on db.SkillCategories;

  entity SkillMaster as projection on db.SkillMaster;

  // Read-only projections for value helps
  @readonly entity Skills as projection on db.Skills;
  @readonly entity Projects as projection on db.Projects;
  @readonly entity Certifications as projection on db.Certifications;
}

// ============================================================
// Analytics Service: For ALP Dashboard (Read-only, aggregatable)
// ============================================================
service SkillAnalyticsService @(path: '/odata/v4/skill-analytics') {

  @readonly
  entity SkillAnalytics as projection on db.SkillAnalytics;

  @readonly
  entity ProjectAnalytics as projection on db.ProjectAnalytics;
}
