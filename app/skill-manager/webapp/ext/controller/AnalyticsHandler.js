sap.ui.define([
  "sap/m/Dialog",
  "sap/m/Button",
  "sap/m/VBox",
  "sap/m/HBox",
  "sap/m/Title",
  "sap/m/Text",
  "sap/m/Label",
  "sap/m/Select",
  "sap/m/Table",
  "sap/m/Column",
  "sap/m/ColumnListItem",
  "sap/m/ObjectStatus",
  "sap/m/ObjectNumber",
  "sap/m/Toolbar",
  "sap/m/ToolbarSpacer",
  "sap/m/SearchField",
  "sap/m/SegmentedButton",
  "sap/m/SegmentedButtonItem",
  "sap/m/OverflowToolbar",
  "sap/m/MessageToast",
  "sap/m/Panel",
  "sap/m/BusyDialog",
  "sap/ui/core/library",
  "sap/ui/core/Item",
  "sap/ui/model/json/JSONModel",
  "sap/viz/ui5/controls/VizFrame",
  "sap/viz/ui5/controls/common/feeds/FeedItem",
  "sap/viz/ui5/data/FlattenedDataset",
  "sap/viz/ui5/data/DimensionDefinition",
  "sap/viz/ui5/data/MeasureDefinition"
], (
  Dialog, Button, VBox, HBox, Title, Text, Label, Select,
  Table, Column, ColumnListItem, ObjectStatus, ObjectNumber,
  Toolbar, ToolbarSpacer, SearchField, SegmentedButton, SegmentedButtonItem,
  OverflowToolbar, MessageToast, Panel, BusyDialog,
  coreLib, Item, JSONModel,
  VizFrame, FeedItem, FlattenedDataset, DimensionDefinition, MeasureDefinition
) => {
  "use strict";

  const { ValueState } = coreLib;
  let _oDialog = null;
  let _allData = [];
  let _oTable = null;
  let _oChartContainer = null;

  // ============================================================
  // Helpers
  // ============================================================
  const _getUniqueValues = (data, field) => {
    const values = [...new Set(data.map((d) => d[field]).filter(Boolean))];
    return values.sort();
  };

  const _proficiencyState = (proficiency) => {
    if (proficiency >= 4) return ValueState.Success;
    if (proficiency === 3) return ValueState.Warning;
    return ValueState.Error;
  };

  // ============================================================
  // Filter Logic
  // ============================================================
  const _applyFilters = (oDeptSelect, oCatSelect, oProfSelect, oSearchField) => {
    const dept = oDeptSelect.getSelectedKey();
    const cat = oCatSelect.getSelectedKey();
    const prof = oProfSelect.getSelectedKey();
    const search = oSearchField.getValue().toLowerCase();

    const filtered = _allData.filter((item) => {
      if (dept && item.department !== dept) return false;
      if (cat && item.categoryName !== cat) return false;
      if (prof && item.proficiencyText !== prof) return false;
      if (search) {
        const searchStr = `${item.associateName} ${item.skillName} ${item.categoryName} ${item.department}`.toLowerCase();
        if (!searchStr.includes(search)) return false;
      }
      return true;
    });

    _oTable.getModel().setData(filtered);
    _updateCountHeader(filtered.length);
    _updateChart(filtered);
  };

  const _updateCountHeader = (count) => {
    const toolbar = _oTable.getHeaderToolbar();
    if (toolbar) {
      toolbar.getContent()[0].setText(`Skill Records (${count})`);
    }
  };

  // ============================================================
  // Chart
  // ============================================================
  const _updateChart = (data) => {
    if (!_oChartContainer) return;
    _oChartContainer.destroyItems();

    const catMap = {};
    data.forEach((d) => {
      const key = d.categoryName || "Unknown";
      if (!catMap[key]) catMap[key] = { category: key, count: 0, total: 0 };
      catMap[key].count++;
      catMap[key].total += (d.proficiency || 0);
    });

    const chartData = Object.values(catMap)
      .map((v) => ({ ...v, avgProf: Math.round((v.total / v.count) * 10) / 10 }))
      .sort((a, b) => b.count - a.count);

    const oDataset = new FlattenedDataset({
      dimensions: [new DimensionDefinition({ name: "category", value: "{category}" })],
      measures: [
        new MeasureDefinition({ name: "count", value: "{count}" }),
        new MeasureDefinition({ name: "avgProf", value: "{avgProf}" })
      ],
      data: { path: "/" }
    });

    const oVizFrame = new VizFrame({
      width: "100%",
      height: "250px",
      vizType: "dual_combination",
      uiConfig: { applicationSet: "fiori" },
      dataset: oDataset,
      feeds: [
        new FeedItem({ uid: "valueAxis", type: "Measure", values: ["count"] }),
        new FeedItem({ uid: "valueAxis2", type: "Measure", values: ["avgProf"] }),
        new FeedItem({ uid: "categoryAxis", type: "Dimension", values: ["category"] })
      ]
    });

    oVizFrame.setVizProperties({
      title: { text: "Skills Distribution & Avg Proficiency by Category", visible: true },
      plotArea: {
        colorPalette: ["#1B7FCC", "#E78C07"],
        dataShape: { primaryAxis: ["bar"], secondaryAxis: ["line"] },
        dataLabel: { visible: true }
      },
      legend: { visible: true },
      categoryAxis: { title: { visible: false } },
      valueAxis: { title: { text: "Count" } },
      valueAxis2: { title: { text: "Avg Proficiency" } }
    });

    const oChartModel = new JSONModel(chartData);
    oVizFrame.setModel(oChartModel);

    oVizFrame.attachSelectData((oEvent) => {
      const aData = oEvent.getParameter("data");
      if (aData && aData.length > 0) {
        const catName = aData[0].data.category;
        MessageToast.show(`Filtering by: ${catName}`);
        const filtered = _allData.filter((item) => item.categoryName === catName);
        _oTable.getModel().setData(filtered);
        _updateCountHeader(filtered.length);
      }
    });

    _oChartContainer.addItem(oVizFrame);
  };

  // ============================================================
  // Table
  // ============================================================
  const _createAnalyticsTable = (data) => {
    _oTable = new Table({
      growing: true,
      growingThreshold: 20,
      alternateRowColors: true,
      fixedLayout: false,
      headerToolbar: new Toolbar({
        content: [
          new Title({ text: `Skill Records (${data.length})` }),
          new ToolbarSpacer(),
          new Button({
            icon: "sap-icon://excel-attachment",
            tooltip: "Export",
            type: "Transparent",
            press: () => { MessageToast.show("Export can be implemented via SheetJS library"); }
          })
        ]
      }),
      columns: [
        new Column({ header: new Label({ text: "Associate" }), width: "12%" }),
        new Column({ header: new Label({ text: "Department" }), width: "10%", demandPopin: true, minScreenWidth: "Tablet" }),
        new Column({ header: new Label({ text: "Skill" }), width: "15%" }),
        new Column({ header: new Label({ text: "Category" }), width: "13%", demandPopin: true, minScreenWidth: "Tablet" }),
        new Column({ header: new Label({ text: "Level" }), width: "6%", hAlign: "Center" }),
        new Column({ header: new Label({ text: "Proficiency" }), width: "10%" }),
        new Column({ header: new Label({ text: "Years" }), width: "5%", hAlign: "End" }),
        new Column({ header: new Label({ text: "Self" }), width: "5%", hAlign: "Center", demandPopin: true, minScreenWidth: "Desktop" }),
        new Column({ header: new Label({ text: "Manager" }), width: "5%", hAlign: "Center", demandPopin: true, minScreenWidth: "Desktop" }),
        new Column({ header: new Label({ text: "Active" }), width: "6%", hAlign: "Center" })
      ],
      items: {
        path: "/",
        template: new ColumnListItem({
          type: "Active",
          cells: [
            new Text({ text: "{associateName}" }),
            new Text({ text: "{department}" }),
            new Text({ text: "{skillName}", wrapping: false }),
            new Text({ text: "{categoryName}" }),
            new ObjectNumber({
              number: "{proficiency}",
              unit: "/5",
              state: { path: "proficiency", formatter: _proficiencyState }
            }),
            new ObjectStatus({
              text: "{proficiencyText}",
              state: { path: "proficiency", formatter: _proficiencyState }
            }),
            new Text({ text: "{yearsOfExp}" }),
            new Text({ text: "{selfRating}" }),
            new Text({ text: "{managerRating}" }),
            new ObjectStatus({
              text: { path: "isCurrent", formatter: (v) => v ? "Yes" : "No" },
              state: { path: "isCurrent", formatter: (v) => v ? ValueState.Success : ValueState.None }
            })
          ]
        })
      }
    });

    const oModel = new JSONModel(data);
    _oTable.setModel(oModel);
    return _oTable;
  };

  // ============================================================
  // Filter Bar
  // ============================================================
  const _createFilterBar = (data) => {
    const departments = _getUniqueValues(data, "department");
    const categories = _getUniqueValues(data, "categoryName");
    const profLevels = _getUniqueValues(data, "proficiencyText");

    const oDeptSelect = new Select({
      width: "180px",
      items: [new Item({ key: "", text: "All Departments" }),
        ...departments.map((d) => new Item({ key: d, text: d }))]
    });

    const oCatSelect = new Select({
      width: "180px",
      items: [new Item({ key: "", text: "All Categories" }),
        ...categories.map((c) => new Item({ key: c, text: c }))]
    });

    const oProfSelect = new Select({
      width: "150px",
      items: [new Item({ key: "", text: "All Levels" }),
        ...profLevels.map((p) => new Item({ key: p, text: p }))]
    });

    const oSearchField = new SearchField({
      width: "200px",
      placeholder: "Search skills..."
    });

    const applyFn = () => _applyFilters(oDeptSelect, oCatSelect, oProfSelect, oSearchField);
    oDeptSelect.attachChange(applyFn);
    oCatSelect.attachChange(applyFn);
    oProfSelect.attachChange(applyFn);
    oSearchField.attachSearch(applyFn);
    oSearchField.attachLiveChange(applyFn);

    const oResetBtn = new Button({
      text: "Reset",
      icon: "sap-icon://clear-filter",
      type: "Transparent",
      press: () => {
        oDeptSelect.setSelectedKey("");
        oCatSelect.setSelectedKey("");
        oProfSelect.setSelectedKey("");
        oSearchField.setValue("");
        _oTable.getModel().setData(_allData);
        _updateCountHeader(_allData.length);
        _updateChart(_allData);
      }
    });

    return new OverflowToolbar({
      content: [
        new Label({ text: "Department:" }),
        oDeptSelect,
        new Label({ text: "Category:" }).addStyleClass("sapUiSmallMarginBegin"),
        oCatSelect,
        new Label({ text: "Level:" }).addStyleClass("sapUiSmallMarginBegin"),
        oProfSelect,
        new ToolbarSpacer(),
        oSearchField,
        oResetBtn
      ]
    }).addStyleClass("sapUiSmallMarginBottom");
  };

  // ============================================================
  // View Toggle
  // ============================================================
  const _createViewToggle = () => {
    return new SegmentedButton({
      selectedKey: "both",
      items: [
        new SegmentedButtonItem({ key: "chart", icon: "sap-icon://bar-chart", tooltip: "Chart Only" }),
        new SegmentedButtonItem({ key: "both", icon: "sap-icon://chart-table-view", tooltip: "Chart + Table" }),
        new SegmentedButtonItem({ key: "table", icon: "sap-icon://table-view", tooltip: "Table Only" })
      ],
      selectionChange: (oEvent) => {
        const key = oEvent.getParameter("item").getKey();
        if (_oChartContainer) _oChartContainer.setVisible(key !== "table");
        if (_oTable) _oTable.setVisible(key !== "chart");
      }
    });
  };

  // ============================================================
  // Summary Strip
  // ============================================================
  const _createSummaryStrip = (data) => {
    const total = data.length;
    const active = data.filter((d) => d.isCurrent).length;
    const avgProf = total > 0 ? (data.reduce((s, d) => s + d.proficiency, 0) / total).toFixed(1) : "0";
    const experts = data.filter((d) => d.proficiency >= 4).length;
    const expertPct = total > 0 ? Math.round((experts / total) * 100) : 0;

    return new HBox({
      justifyContent: "SpaceBetween",
      alignItems: "Center",
      items: [
        new HBox({
          items: [
            new ObjectNumber({ number: total, unit: "records", state: ValueState.Information }).addStyleClass("sapUiSmallMarginEnd"),
            new ObjectStatus({ text: `${active} active`, state: ValueState.Success }).addStyleClass("sapUiSmallMarginEnd"),
            new ObjectStatus({ text: `Avg: ${avgProf}/5`, state: parseFloat(avgProf) >= 3.5 ? ValueState.Success : ValueState.Warning }).addStyleClass("sapUiSmallMarginEnd"),
            new ObjectStatus({ text: `${expertPct}% Advanced+`, state: ValueState.Information })
          ]
        }),
        _createViewToggle()
      ]
    }).addStyleClass("sapUiSmallMargin");
  };

  // ============================================================
  // Fetch Data
  // ============================================================
  const _fetchAnalyticsData = async () => {
    const baseUrl = document.location.origin;
    const resp = await fetch(`${baseUrl}/odata/v4/skill-analytics/SkillAnalytics`);
    const json = await resp.json();
    return json.value || [];
  };

  // ============================================================
  // Build Analytics View
  // ============================================================
  const _buildAnalyticsView = async () => {
    _allData = await _fetchAnalyticsData();

    const oFilterBar = _createFilterBar(_allData);
    const oSummary = _createSummaryStrip(_allData);

    _oChartContainer = new VBox({ visible: true });
    _updateChart(_allData);

    const oTable = _createAnalyticsTable(_allData);

    return new VBox({
      items: [
        new Panel({
          headerText: "Filters",
          expandable: true,
          expanded: true,
          content: [oFilterBar]
        }).addStyleClass("sapUiNoContentPadding"),
        oSummary,
        _oChartContainer,
        oTable
      ]
    });
  };

  // ============================================================
  // Public API
  // ============================================================
  return {
    onOpenAnalytics: async (oEvent) => {
      if (_oDialog) {
        _oDialog.destroy();
        _oDialog = null;
        _oTable = null;
        _oChartContainer = null;
      }

      const oBusyDialog = new BusyDialog({ title: "Loading Analytics", text: "Fetching skill data..." });
      oBusyDialog.open();

      try {
        const oContent = await _buildAnalyticsView();

        oBusyDialog.close();
        oBusyDialog.destroy();

        _oDialog = new Dialog({
          title: "Skills Analytical List Page",
          icon: "sap-icon://trend-up",
          contentWidth: "95%",
          contentHeight: "90%",
          resizable: true,
          draggable: true,
          content: [oContent],
          endButton: new Button({
            text: "Close",
            type: "Emphasized",
            press: () => { _oDialog.close(); }
          }),
          beginButton: new Button({
            text: "Open Full Page",
            icon: "sap-icon://full-screen",
            type: "Transparent",
            press: () => {
              window.open(`${document.location.origin}/skill-dashboard/webapp/index.html`, "_blank");
            }
          })
        });

        _oDialog.addStyleClass("sapUiContentPadding");
        _oDialog.open();
      } catch (oError) {
        oBusyDialog.close();
        oBusyDialog.destroy();
        MessageToast.show(`Error loading analytics: ${oError.message}`);
      }
    }
  };
});
