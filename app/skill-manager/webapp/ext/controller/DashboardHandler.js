sap.ui.define([
  "sap/m/Dialog",
  "sap/m/Button",
  "sap/m/VBox",
  "sap/m/HBox",
  "sap/m/GenericTile",
  "sap/m/TileContent",
  "sap/m/NumericContent",
  "sap/m/Title",
  "sap/m/Text",
  "sap/m/Table",
  "sap/m/Column",
  "sap/m/ColumnListItem",
  "sap/m/Label",
  "sap/m/ObjectStatus",
  "sap/m/Toolbar",
  "sap/m/ToolbarSpacer",
  "sap/m/IconTabBar",
  "sap/m/IconTabFilter",
  "sap/m/MessageToast",
  "sap/m/BusyDialog",
  "sap/ui/core/library",
  "sap/ui/model/json/JSONModel",
  "sap/viz/ui5/controls/VizFrame",
  "sap/viz/ui5/controls/common/feeds/FeedItem",
  "sap/viz/ui5/data/FlattenedDataset",
  "sap/viz/ui5/data/DimensionDefinition",
  "sap/viz/ui5/data/MeasureDefinition"
], (
  Dialog, Button, VBox, HBox, GenericTile, TileContent, NumericContent,
  Title, Text, Table, Column, ColumnListItem, Label, ObjectStatus,
  Toolbar, ToolbarSpacer, IconTabBar, IconTabFilter, MessageToast, BusyDialog,
  coreLib, JSONModel,
  VizFrame, FeedItem, FlattenedDataset, DimensionDefinition, MeasureDefinition
) => {
  "use strict";

  const { ValueState } = coreLib;
  let _oDialog = null;
  let _allSkillData = [];
  let _oDetailTable = null;

  // ============================================================
  // Data Processing
  // ============================================================
  const _aggregateByField = (data, field) => {
    const map = {};
    data.forEach((item) => {
      const key = item[field] || "Unknown";
      if (!map[key]) {
        map[key] = { name: key, count: 0, totalProf: 0 };
      }
      map[key].count++;
      map[key].totalProf += (item.proficiency || 0);
    });
    return Object.values(map)
      .map((v) => {
        v.avgProf = Math.round((v.totalProf / v.count) * 10) / 10;
        return v;
      })
      .sort((a, b) => b.count - a.count);
  };

  const _aggregateByProficiency = (data) => {
    const levels = { Beginner: 0, Intermediate: 0, Advanced: 0, Expert: 0 };
    data.forEach((item) => {
      const p = item.proficiency || 1;
      if (p <= 2) levels.Beginner++;
      else if (p === 3) levels.Intermediate++;
      else if (p === 4) levels.Advanced++;
      else levels.Expert++;
    });
    return Object.entries(levels).map(([level, count]) => ({ level, count }));
  };

  const _computeKPIs = (skillData, projectData, associateData) => {
    const totalSkills = skillData.length;
    const activeSkills = skillData.filter((s) => s.isCurrent).length;
    const avgProf = totalSkills > 0
      ? Math.round((skillData.reduce((sum, s) => sum + (s.proficiency || 0), 0) / totalSkills) * 10) / 10
      : 0;
    const activeProjects = projectData.filter((p) => p.isCurrent).length;
    const totalAssociates = associateData.length;
    const skillCoverage = totalAssociates > 0
      ? Math.round((associateData.filter((a) => a.skillCount >= 3).length / totalAssociates) * 100)
      : 0;

    return { totalSkills, activeSkills, avgProficiency: avgProf, activeProjects, totalAssociates, skillCoverage };
  };

  // ============================================================
  // Chart Builders
  // ============================================================
  const _createVizFrame = (chartData, vizType, dimension, measure, title, colorPalette, feedConfig) => {
    const oDataset = new FlattenedDataset({
      dimensions: [new DimensionDefinition({ name: dimension, value: `{${dimension}}` })],
      measures: [new MeasureDefinition({ name: measure, value: `{${measure}}` })],
      data: { path: "/" }
    });

    const oVizFrame = new VizFrame({
      width: "100%",
      height: "280px",
      vizType,
      uiConfig: { applicationSet: "fiori" },
      dataset: oDataset,
      feeds: feedConfig
    });

    oVizFrame.setVizProperties({
      title: { text: title, visible: true },
      plotArea: { colorPalette, dataLabel: { visible: vizType === "donut" } },
      legend: { visible: vizType === "donut" },
      categoryAxis: { title: { visible: false } },
      valueAxis: { title: { visible: false } }
    });

    const oModel = new JSONModel(chartData);
    oVizFrame.setModel(oModel);

    oVizFrame.attachSelectData((oEvent) => {
      const aData = oEvent.getParameter("data");
      if (aData && aData.length > 0) {
        const selected = aData[0].data;
        const filterValue = selected[dimension];
        MessageToast.show(`Drill-down: ${dimension} = ${filterValue}`);
        _filterDetailTable(dimension, filterValue);
      }
    });

    return oVizFrame;
  };

  const _createBarChart = (data, dimension, measure, title) => {
    return _createVizFrame(data, "bar", dimension, measure, title,
      ["#1B7FCC", "#2FA0E4", "#5BB8ED", "#91D2F7", "#BFE5FC", "#E8F5FF"],
      [
        new FeedItem({ uid: "valueAxis", type: "Measure", values: [measure] }),
        new FeedItem({ uid: "categoryAxis", type: "Dimension", values: [dimension] })
      ]
    );
  };

  const _createDonutChart = (data, dimension, measure, title) => {
    return _createVizFrame(data, "donut", dimension, measure, title,
      ["#BB0000", "#E78C07", "#2B7D2B", "#1B7FCC"],
      [
        new FeedItem({ uid: "size", type: "Measure", values: [measure] }),
        new FeedItem({ uid: "color", type: "Dimension", values: [dimension] })
      ]
    );
  };

  const _createColumnChart = (data, dimension, measure, title) => {
    return _createVizFrame(data, "column", dimension, measure, title,
      ["#2B7D2B", "#5BB84D", "#1B7FCC", "#E78C07", "#5B2C87"],
      [
        new FeedItem({ uid: "valueAxis", type: "Measure", values: [measure] }),
        new FeedItem({ uid: "categoryAxis", type: "Dimension", values: [dimension] })
      ]
    );
  };

  // ============================================================
  // Drill-down Table
  // ============================================================
  const _filterDetailTable = (dimension, value) => {
    if (!_oDetailTable) return;
    const fieldMap = { name: "categoryName", level: "proficiencyText", department: "department" };
    const field = fieldMap[dimension] || dimension;
    const filtered = _allSkillData.filter((s) => s[field] === value);
    _oDetailTable.getModel().setData(filtered);
    _oDetailTable.getHeaderToolbar().getContent()[0].setText(`Drill-down Results (${filtered.length})`);
  };

  const _createDetailTable = () => {
    _oDetailTable = new Table({
      growing: true,
      growingThreshold: 15,
      alternateRowColors: true,
      headerToolbar: new Toolbar({
        content: [
          new Title({ text: `All Skills (${_allSkillData.length})` }),
          new ToolbarSpacer(),
          new Button({
            text: "Reset",
            icon: "sap-icon://reset",
            type: "Transparent",
            press: () => {
              _oDetailTable.getModel().setData(_allSkillData);
              _oDetailTable.getHeaderToolbar().getContent()[0].setText(`All Skills (${_allSkillData.length})`);
            }
          })
        ]
      }),
      columns: [
        new Column({ header: new Label({ text: "Associate" }) }),
        new Column({ header: new Label({ text: "Skill" }) }),
        new Column({ header: new Label({ text: "Category" }) }),
        new Column({ header: new Label({ text: "Proficiency" }), width: "7rem" }),
        new Column({ header: new Label({ text: "Department" }), demandPopin: true, minScreenWidth: "Tablet" }),
        new Column({ header: new Label({ text: "Years" }), width: "5rem", hAlign: "End" })
      ],
      items: {
        path: "/",
        template: new ColumnListItem({
          cells: [
            new Text({ text: "{associateName}" }),
            new Text({ text: "{skillName}" }),
            new Text({ text: "{categoryName}" }),
            new ObjectStatus({
              text: "{proficiencyText}",
              state: {
                path: "proficiency",
                formatter: (v) => {
                  if (v >= 4) return ValueState.Success;
                  if (v === 3) return ValueState.Warning;
                  return ValueState.Error;
                }
              }
            }),
            new Text({ text: "{department}" }),
            new Text({ text: "{yearsOfExp}" })
          ]
        })
      }
    });

    const oModel = new JSONModel(_allSkillData);
    _oDetailTable.setModel(oModel);
    return _oDetailTable;
  };

  // ============================================================
  // KPI Tiles
  // ============================================================
  const _createKPITiles = (kpis) => {
    const tileConfig = [
      { header: "Total Skills", sub: "Tracked in system", value: kpis.totalSkills, icon: "sap-icon://education", color: "Neutral" },
      { header: "Active Skills", sub: "Currently in use", value: kpis.activeSkills, icon: "sap-icon://activate", color: "Good" },
      { header: "Avg Proficiency", sub: "Scale 1 to 5", value: kpis.avgProficiency, icon: "sap-icon://bar-chart", color: "Critical" },
      { header: "Active Projects", sub: "Currently ongoing", value: kpis.activeProjects, icon: "sap-icon://project-definition-triangle-2", color: "Good" },
      { header: "Skill Coverage", sub: "Associates with 3+ skills", value: kpis.skillCoverage, icon: "sap-icon://personnel-view", color: "Good" }
    ];

    const tiles = tileConfig.map((cfg) => new GenericTile({
      header: cfg.header,
      subheader: cfg.sub,
      frameType: "OneByOne",
      tileContent: new TileContent({
        content: new NumericContent({
          value: cfg.value,
          valueColor: cfg.color,
          icon: cfg.icon,
          scale: cfg.header === "Skill Coverage" ? "%" : undefined
        })
      })
    }).addStyleClass("sapUiSmallMarginEnd"));

    return new HBox({
      wrap: "Wrap",
      items: tiles
    }).addStyleClass("sapUiSmallMargin");
  };

  // ============================================================
  // Fetch Data (async/await only, no .then())
  // ============================================================
  const _fetchData = async () => {
    const baseUrl = document.location.origin;

    const skillResp = await fetch(`${baseUrl}/odata/v4/skill-analytics/SkillAnalytics`);
    const skillJson = await skillResp.json();

    const projectResp = await fetch(`${baseUrl}/odata/v4/skill-analytics/ProjectAnalytics`);
    const projectJson = await projectResp.json();

    const assocResp = await fetch(`${baseUrl}/odata/v4/skill-admin/Associates`);
    const assocJson = await assocResp.json();

    return {
      skillData: skillJson.value || [],
      projectData: projectJson.value || [],
      associateData: assocJson.value || []
    };
  };

  // ============================================================
  // Build Dashboard Content
  // ============================================================
  const _buildDashboard = async () => {
    const { skillData, projectData, associateData } = await _fetchData();
    _allSkillData = skillData;

    const kpis = _computeKPIs(skillData, projectData, associateData);
    const byCategory = _aggregateByField(skillData, "categoryName");
    const byDepartment = _aggregateByField(skillData, "department");
    const byProficiency = _aggregateByProficiency(skillData);

    const oKPITiles = _createKPITiles(kpis);

    const oIconTabBar = new IconTabBar({
      expandable: false,
      items: [
        new IconTabFilter({
          text: "By Category",
          icon: "sap-icon://bar-chart",
          content: [_createBarChart(byCategory, "name", "count", "Skills by Category")]
        }),
        new IconTabFilter({
          text: "Proficiency Distribution",
          icon: "sap-icon://donut-chart",
          content: [_createDonutChart(byProficiency, "level", "count", "Proficiency Level Distribution")]
        }),
        new IconTabFilter({
          text: "By Department",
          icon: "sap-icon://column-chart-dual-axis",
          content: [_createColumnChart(byDepartment, "name", "count", "Skills by Department")]
        })
      ]
    });

    const oDetailTable = _createDetailTable();

    return new VBox({
      items: [
        new Title({ text: "Key Performance Indicators", level: "H4" }).addStyleClass("sapUiSmallMarginBegin sapUiSmallMarginTop"),
        oKPITiles,
        new Title({ text: "Charts — Click to drill-down", level: "H4" }).addStyleClass("sapUiSmallMarginBegin sapUiMediumMarginTop"),
        oIconTabBar,
        new Title({ text: "Detail View", level: "H4" }).addStyleClass("sapUiSmallMarginBegin sapUiMediumMarginTop"),
        oDetailTable
      ]
    });
  };

  // ============================================================
  // Public API
  // ============================================================
  return {
    onOpenDashboard: async (oEvent) => {
      if (_oDialog) {
        _oDialog.destroy();
        _oDialog = null;
        _oDetailTable = null;
      }

      const oBusyDialog = new BusyDialog({ title: "Loading Dashboard", text: "Fetching analytics data..." });
      oBusyDialog.open();

      try {
        const oContent = await _buildDashboard();

        oBusyDialog.close();
        oBusyDialog.destroy();

        _oDialog = new Dialog({
          title: "Skills Analytics Dashboard",
          icon: "sap-icon://business-objects-experience",
          contentWidth: "90%",
          contentHeight: "85%",
          resizable: true,
          draggable: true,
          content: [oContent],
          endButton: new Button({
            text: "Close",
            type: "Emphasized",
            press: () => { _oDialog.close(); }
          })
        });

        _oDialog.addStyleClass("sapUiContentPadding");
        _oDialog.open();
      } catch (oError) {
        oBusyDialog.close();
        oBusyDialog.destroy();
        MessageToast.show(`Error loading dashboard: ${oError.message}`);
      }
    }
  };
});
