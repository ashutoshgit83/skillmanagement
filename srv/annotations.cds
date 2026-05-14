using SkillAdminService as service from './service';

// ============================================================
// Associates: List Report Annotations
// ============================================================
annotate service.Associates with @(
  UI: {
    HeaderInfo: {
      TypeName: 'Associate',
      TypeNamePlural: 'Associates',
      Title: { Value: fullName },
      Description: { Value: designation }
    },
    SelectionFields: [
      department, designation, location, status
    ],
    LineItem: [
      { $Type: 'UI.DataField', Value: employeeId,      Position: 10, Importance: #High },
      { $Type: 'UI.DataField', Value: fullName,        Position: 20, Importance: #High },
      { $Type: 'UI.DataField', Value: designation,     Position: 30, Importance: #High },
      { $Type: 'UI.DataField', Value: department,      Position: 40, Importance: #High },
      { $Type: 'UI.DataField', Value: location,        Position: 50, Importance: #Medium },
      { $Type: 'UI.DataField', Value: totalExperience, Position: 60, Importance: #Medium },
      { $Type: 'UI.DataField', Value: sapExperience,   Position: 70, Importance: #Medium },
      { $Type: 'UI.DataField', Value: skillCount,      Position: 80, Importance: #Medium },
      {
        $Type: 'UI.DataFieldForAnnotation',
        Target: '@UI.DataPoint#avgProficiency',
        Label: 'Avg Proficiency',
        Position: 90,
        Importance: #Medium
      },
      { $Type: 'UI.DataField', Value: status,          Position: 100, Importance: #High }
    ],
    DataPoint#avgProficiency: {
      Value: avgProficiency,
      Title: 'Average Proficiency',
      TargetValue: 5,
      Visualization: #RATING
    },
    // Object Page Header
    HeaderFacets: [
      { $Type: 'UI.ReferenceFacet', Target: '@UI.DataPoint#experience', ID: 'ExpHeader' },
      { $Type: 'UI.ReferenceFacet', Target: '@UI.DataPoint#sapExp', ID: 'SAPExpHeader' },
      { $Type: 'UI.ReferenceFacet', Target: '@UI.DataPoint#skills', ID: 'SkillsHeader' },
      { $Type: 'UI.ReferenceFacet', Target: '@UI.DataPoint#proficiency', ID: 'ProfHeader' }
    ],
    DataPoint#experience: {
      Value: totalExperience,
      Title: 'Total Experience (Yrs)'
    },
    DataPoint#sapExp: {
      Value: sapExperience,
      Title: 'SAP Experience (Yrs)'
    },
    DataPoint#skills: {
      Value: skillCount,
      Title: 'Number of Skills'
    },
    DataPoint#proficiency: {
      Value: avgProficiency,
      Title: 'Avg Proficiency',
      TargetValue: 5,
      Visualization: #RATING
    },
    // Object Page Facets
    Facets: [
      {
        $Type: 'UI.CollectionFacet',
        ID: 'GeneralInfo',
        Label: 'General Information',
        Facets: [
          { $Type: 'UI.ReferenceFacet', Target: '@UI.FieldGroup#Personal', Label: 'Personal Details' },
          { $Type: 'UI.ReferenceFacet', Target: '@UI.FieldGroup#Professional', Label: 'Professional Details' }
        ]
      },
      { $Type: 'UI.ReferenceFacet', Target: 'skills/@UI.LineItem', Label: 'SAP Skills', ID: 'SkillsFacet' },
      { $Type: 'UI.ReferenceFacet', Target: 'projects/@UI.LineItem', Label: 'Project History', ID: 'ProjectsFacet' },
      { $Type: 'UI.ReferenceFacet', Target: 'certifications/@UI.LineItem', Label: 'Certifications', ID: 'CertsFacet' }
    ],
    FieldGroup#Personal: {
      Data: [
        { $Type: 'UI.DataField', Value: employeeId },
        { $Type: 'UI.DataField', Value: firstName },
        { $Type: 'UI.DataField', Value: lastName },
        { $Type: 'UI.DataField', Value: fullName },
        { $Type: 'UI.DataField', Value: email },
        { $Type: 'UI.DataField', Value: dateOfJoining },
        { $Type: 'UI.DataField', Value: location }
      ]
    },
    FieldGroup#Professional: {
      Data: [
        { $Type: 'UI.DataField', Value: designation },
        { $Type: 'UI.DataField', Value: department },
        { $Type: 'UI.DataField', Value: totalExperience },
        { $Type: 'UI.DataField', Value: sapExperience },
        { $Type: 'UI.DataField', Value: status }
      ]
    }
  }
);

// ============================================================
// Skills: Inline LineItem (in Object Page)
// ============================================================
annotate service.Skills with @(
  UI: {
    HeaderInfo: {
      TypeName: 'Skill',
      TypeNamePlural: 'Skills',
      Title: { Value: skillName },
      Description: { Value: proficiencyText }
    },
    LineItem: [
      { $Type: 'UI.DataField', Value: skillName,         Position: 10, Importance: #High },
      { $Type: 'UI.DataField', Value: skillCode,         Position: 20, Importance: #Medium },
      { $Type: 'UI.DataField', Value: category.name,     Position: 30, Importance: #High },
      { $Type: 'UI.DataField', Value: proficiency,       Position: 40, Importance: #High },
      { $Type: 'UI.DataField', Value: proficiencyText,   Position: 50, Importance: #Medium },
      { $Type: 'UI.DataField', Value: yearsOfExp,        Position: 60, Importance: #Medium },
      { $Type: 'UI.DataField', Value: isCurrent,         Position: 70, Importance: #Medium },
      { $Type: 'UI.DataField', Value: selfRating,        Position: 80, Importance: #Low },
      { $Type: 'UI.DataField', Value: managerRating,     Position: 90, Importance: #Low },
      { $Type: 'UI.DataField', Value: lastUsedDate,      Position: 100, Importance: #Low }
    ]
  }
);

// ============================================================
// Projects: Inline LineItem (in Object Page)
// ============================================================
annotate service.Projects with @(
  UI: {
    HeaderInfo: {
      TypeName: 'Project',
      TypeNamePlural: 'Projects',
      Title: { Value: projectName },
      Description: { Value: role }
    },
    LineItem: [
      { $Type: 'UI.DataField', Value: projectName,   Position: 10, Importance: #High },
      { $Type: 'UI.DataField', Value: clientName,    Position: 20, Importance: #High },
      { $Type: 'UI.DataField', Value: role,          Position: 30, Importance: #High },
      { $Type: 'UI.DataField', Value: sapModule,     Position: 40, Importance: #High },
      { $Type: 'UI.DataField', Value: technologies,  Position: 50, Importance: #Medium },
      { $Type: 'UI.DataField', Value: startDate,     Position: 60, Importance: #Medium },
      { $Type: 'UI.DataField', Value: endDate,       Position: 70, Importance: #Medium },
      { $Type: 'UI.DataField', Value: isCurrent,     Position: 80, Importance: #High },
      { $Type: 'UI.DataField', Value: status,        Position: 90, Importance: #Medium },
      { $Type: 'UI.DataField', Value: teamSize,      Position: 100, Importance: #Low },
      { $Type: 'UI.DataField', Value: methodology,   Position: 110, Importance: #Low }
    ]
  }
);

// ============================================================
// Certifications: Inline LineItem (in Object Page)
// ============================================================
annotate service.Certifications with @(
  UI: {
    HeaderInfo: {
      TypeName: 'Certification',
      TypeNamePlural: 'Certifications',
      Title: { Value: certName }
    },
    LineItem: [
      { $Type: 'UI.DataField', Value: certName,     Position: 10, Importance: #High },
      { $Type: 'UI.DataField', Value: provider,     Position: 20, Importance: #High },
      { $Type: 'UI.DataField', Value: certDate,     Position: 30, Importance: #Medium },
      { $Type: 'UI.DataField', Value: expiryDate,   Position: 40, Importance: #Medium },
      { $Type: 'UI.DataField', Value: certId,       Position: 50, Importance: #Low },
      { $Type: 'UI.DataField', Value: isValid,      Position: 60, Importance: #High }
    ]
  }
);
