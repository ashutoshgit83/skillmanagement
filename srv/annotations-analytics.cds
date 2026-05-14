using SkillAnalyticsService as analytics from './service';

// ============================================================
// Skill Analytics: ALP Annotations with KPIs & Charts
// ============================================================
annotate analytics.SkillAnalytics with @(
  UI: {
    HeaderInfo: {
      TypeName: 'Skill Record',
      TypeNamePlural: 'Skill Analytics',
      Title: { Value: associateName },
      Description: { Value: skillName }
    },

    // ----- KPI: Average Proficiency Level -----
    KPI#avgProficiency: {
      DataPoint: {
        Value: proficiency,
        Title: 'Avg Proficiency Level',
        Description: 'Average skill proficiency across associates',
        TrendCalculation: {
          ReferenceValue: 3,
          UpDifference: 1,
          DownDifference: 1
        }
      },
      Detail: {
        DefaultPresentationVariant: { Visualizations: ['@UI.Chart#profByCategory'] }
      },
      ID: 'AvgProficiency',
      ShortDescription: 'Proficiency'
    },

    // ----- KPI: Total Skills Count -----
    KPI#totalSkills: {
      DataPoint: {
        Value: proficiency,
        Title: 'Total Skills Tracked',
        Description: 'Total number of skill records in the system'
      },
      Detail: {
        DefaultPresentationVariant: { Visualizations: ['@UI.Chart#skillsByDept'] }
      },
      ID: 'TotalSkills',
      ShortDescription: 'Skills'
    },

    // ----- KPI: Current Skills Usage -----
    KPI#currentSkills: {
      DataPoint: {
        Value: proficiency,
        Title: 'Active Skills',
        Description: 'Skills currently being used by associates'
      },
      Detail: {
        DefaultPresentationVariant: { Visualizations: ['@UI.Chart#profDistribution'] }
      },
      ID: 'CurrentSkills',
      ShortDescription: 'Active'
    },

    // ----- Charts -----
    Chart#profByCategory: {
      Title: 'Proficiency by Skill Category',
      ChartType: #Bar,
      Dimensions: [categoryName],
      Measures: [proficiency],
      DimensionAttributes: [{
        Dimension: categoryName,
        Role: #Category
      }],
      MeasureAttributes: [{
        Measure: proficiency,
        Role: #Axis1
      }]
    },

    Chart#skillsByDept: {
      Title: 'Skills Distribution by Department',
      ChartType: #Column,
      Dimensions: [department],
      Measures: [proficiency],
      DimensionAttributes: [{
        Dimension: department,
        Role: #Category
      }],
      MeasureAttributes: [{
        Measure: proficiency,
        Role: #Axis1
      }]
    },

    Chart#profDistribution: {
      Title: 'Proficiency Level Distribution',
      ChartType: #Donut,
      Dimensions: [proficiencyText],
      Measures: [proficiency],
      DimensionAttributes: [{
        Dimension: proficiencyText,
        Role: #Category
      }],
      MeasureAttributes: [{
        Measure: proficiency,
        Role: #Axis1
      }]
    },

    // ----- Main Chart for ALP -----
    Chart: {
      Title: 'Skills Overview',
      ChartType: #Column,
      Dimensions: [categoryName, department],
      Measures: [proficiency],
      DimensionAttributes: [
        { Dimension: categoryName, Role: #Category },
        { Dimension: department, Role: #Series }
      ],
      MeasureAttributes: [{
        Measure: proficiency,
        Role: #Axis1
      }]
    },

    // ----- Selection Fields (Filters) -----
    SelectionFields: [
      department, categoryName, proficiencyText, designation, location, isCurrent
    ],

    // ----- Presentation Variant -----
    PresentationVariant: {
      Visualizations: ['@UI.Chart', '@UI.LineItem'],
      SortOrder: [{ Property: associateName }]
    },

    // ----- Line Item for Table in ALP -----
    LineItem: [
      { $Type: 'UI.DataField', Value: associateName,   Position: 10, Importance: #High },
      { $Type: 'UI.DataField', Value: employeeId,      Position: 20, Importance: #Medium },
      { $Type: 'UI.DataField', Value: department,      Position: 30, Importance: #High },
      { $Type: 'UI.DataField', Value: designation,     Position: 40, Importance: #Medium },
      { $Type: 'UI.DataField', Value: categoryName,    Position: 50, Importance: #High },
      { $Type: 'UI.DataField', Value: skillName,       Position: 60, Importance: #High },
      { $Type: 'UI.DataField', Value: proficiency,     Position: 70, Importance: #High },
      { $Type: 'UI.DataField', Value: proficiencyText, Position: 80, Importance: #Medium },
      { $Type: 'UI.DataField', Value: yearsOfExp,      Position: 90, Importance: #Medium },
      { $Type: 'UI.DataField', Value: isCurrent,       Position: 100, Importance: #Medium }
    ]
  }
);

// ============================================================
// Project Analytics: Chart + Table
// ============================================================
annotate analytics.ProjectAnalytics with @(
  UI: {
    HeaderInfo: {
      TypeName: 'Project Record',
      TypeNamePlural: 'Project Analytics',
      Title: { Value: projectName },
      Description: { Value: associateName }
    },
    Chart: {
      Title: 'Projects by SAP Module',
      ChartType: #Bar,
      Dimensions: [sapModule],
      Measures: [teamSize],
      DimensionAttributes: [{
        Dimension: sapModule,
        Role: #Category
      }],
      MeasureAttributes: [{
        Measure: teamSize,
        Role: #Axis1
      }]
    },
    SelectionFields: [
      department, sapModule, status, isCurrent, methodology
    ],
    LineItem: [
      { $Type: 'UI.DataField', Value: associateName,  Position: 10, Importance: #High },
      { $Type: 'UI.DataField', Value: projectName,    Position: 20, Importance: #High },
      { $Type: 'UI.DataField', Value: clientName,     Position: 30, Importance: #High },
      { $Type: 'UI.DataField', Value: role,           Position: 40, Importance: #Medium },
      { $Type: 'UI.DataField', Value: sapModule,      Position: 50, Importance: #High },
      { $Type: 'UI.DataField', Value: technologies,   Position: 60, Importance: #Medium },
      { $Type: 'UI.DataField', Value: startDate,      Position: 70, Importance: #Medium },
      { $Type: 'UI.DataField', Value: endDate,        Position: 80, Importance: #Medium },
      { $Type: 'UI.DataField', Value: isCurrent,      Position: 90, Importance: #High },
      { $Type: 'UI.DataField', Value: status,         Position: 100, Importance: #Medium }
    ]
  }
);
