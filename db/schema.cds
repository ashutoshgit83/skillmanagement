namespace com.bosch.skilltracker;

using { cuid, managed } from '@sap/cds/common';

// ============================================================
// Master Data: Skill Categories & SAP Skills
// ============================================================

entity SkillCategories : cuid, managed {
  name        : String(100) @title: 'Category';
  description : String(500) @title: 'Description';
  icon        : String(50)  @title: 'Icon';
  skills      : Association to many Skills on skills.category = $self;
}

entity SkillMaster : cuid, managed {
  name         : String(150)  @title: 'Skill Name';
  code         : String(30)   @title: 'Skill Code';
  category     : Association to SkillCategories @title: 'Category';
  description  : String(1000) @title: 'Description';
  isActive     : Boolean default true @title: 'Active';
}

// ============================================================
// Core Entities: Associates & their Skills/Projects
// ============================================================

entity Associates : cuid, managed {
  employeeId       : String(20)  @title: 'Employee ID';
  firstName        : String(100) @title: 'First Name';
  lastName         : String(100) @title: 'Last Name';
  fullName         : String(200) @title: 'Full Name';
  email            : String(200) @title: 'Email';
  designation      : String(100) @title: 'Designation';
  department       : String(100) @title: 'Department';
  location         : String(100) @title: 'Location';
  dateOfJoining    : Date        @title: 'Date of Joining';
  totalExperience  : Decimal(4,1) @title: 'Total Experience (Years)';
  sapExperience    : Decimal(4,1) @title: 'SAP Experience (Years)';
  skillCount       : Integer default 0 @title: 'Number of Skills';
  avgProficiency   : Decimal(3,1) default 0 @title: 'Average Proficiency';
  status           : String(20) default 'Active' @title: 'Status';
  skills           : Composition of many Skills on skills.associate = $self;
  projects         : Composition of many Projects on projects.associate = $self;
  certifications   : Composition of many Certifications on certifications.associate = $self;
}

entity Skills : cuid, managed {
  associate        : Association to Associates @title: 'Associate';
  category         : Association to SkillCategories @title: 'Skill Category';
  skillName        : String(150)   @title: 'Skill Name';
  skillCode        : String(30)    @title: 'Skill Code';
  proficiency      : Integer       @title: 'Proficiency Level';  // 1-5
  proficiencyText  : String(20)    @title: 'Proficiency';
  yearsOfExp       : Decimal(4,1)  @title: 'Years of Experience';
  lastUsedDate     : Date          @title: 'Last Used';
  isCurrent        : Boolean default true @title: 'Currently Using';
  selfRating       : Integer       @title: 'Self Rating';  // 1-5
  managerRating    : Integer       @title: 'Manager Rating';  // 1-5
  notes            : String(1000)  @title: 'Notes';
}

entity Projects : cuid, managed {
  associate        : Association to Associates @title: 'Associate';
  projectName      : String(200)  @title: 'Project Name';
  clientName       : String(200)  @title: 'Client / Business Unit';
  role             : String(100)  @title: 'Role in Project';
  sapModule        : String(50)   @title: 'Primary SAP Module';
  technologies     : String(500)  @title: 'Technologies Used';
  startDate        : Date         @title: 'Start Date';
  endDate          : Date         @title: 'End Date';
  isCurrent        : Boolean default false @title: 'Current Project';
  status           : String(20) default 'Completed' @title: 'Project Status';
  description      : String(2000) @title: 'Project Description';
  achievements     : String(2000) @title: 'Key Achievements';
  teamSize         : Integer      @title: 'Team Size';
  methodology      : String(50)   @title: 'Methodology';
}

entity Certifications : cuid, managed {
  associate        : Association to Associates @title: 'Associate';
  certName         : String(300)  @title: 'Certification Name';
  provider         : String(100)  @title: 'Provider';
  certDate         : Date         @title: 'Certification Date';
  expiryDate       : Date         @title: 'Expiry Date';
  certId           : String(100)  @title: 'Certificate ID';
  isValid          : Boolean default true @title: 'Valid';
}

// ============================================================
// Analytics Views (for ALP KPIs)
// ============================================================

@Aggregation.ApplySupported.PropertyRestrictions: true
entity SkillAnalytics as projection on Skills {
  key ID,
  associate.employeeId   as employeeId,
  associate.fullName     as associateName,
  associate.department   as department,
  associate.designation  as designation,
  associate.location     as location,
  category.name          as categoryName,
  skillName,
  skillCode,
  proficiency,
  proficiencyText,
  yearsOfExp,
  isCurrent,
  lastUsedDate,
  selfRating,
  managerRating
}

@Aggregation.ApplySupported.PropertyRestrictions: true
entity ProjectAnalytics as projection on Projects {
  key ID,
  associate.employeeId   as employeeId,
  associate.fullName     as associateName,
  associate.department   as department,
  projectName,
  clientName,
  role,
  sapModule,
  technologies,
  startDate,
  endDate,
  isCurrent,
  status,
  teamSize,
  methodology
}
