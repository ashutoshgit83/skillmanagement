import plotly.graph_objects as go
from plotly.subplots import make_subplots
import plotly.express as px
import json

# ============================================================
# Data from our CAP application
# ============================================================
skills_data = [
    {"associateName": "Rajesh Kumar", "skillName": "SAP MM", "categoryName": "SAP Functional Modules", "proficiency": 5, "proficiencyText": "Expert", "department": "SAP CoE", "yearsOfExp": 8.0, "isCurrent": True},
    {"associateName": "Rajesh Kumar", "skillName": "SAP SD", "categoryName": "SAP Functional Modules", "proficiency": 4, "proficiencyText": "Advanced", "department": "SAP CoE", "yearsOfExp": 6.0, "isCurrent": True},
    {"associateName": "Rajesh Kumar", "skillName": "ABAP Programming", "categoryName": "SAP Technical", "proficiency": 4, "proficiencyText": "Advanced", "department": "SAP CoE", "yearsOfExp": 7.0, "isCurrent": True},
    {"associateName": "Rajesh Kumar", "skillName": "SAP Fiori / UI5", "categoryName": "SAP Technical", "proficiency": 3, "proficiencyText": "Intermediate", "department": "SAP CoE", "yearsOfExp": 3.0, "isCurrent": True},
    {"associateName": "Rajesh Kumar", "skillName": "SAP CPI", "categoryName": "SAP Integration", "proficiency": 4, "proficiencyText": "Advanced", "department": "SAP CoE", "yearsOfExp": 4.0, "isCurrent": True},
    {"associateName": "Rajesh Kumar", "skillName": "SAP Activate", "categoryName": "Project Management", "proficiency": 4, "proficiencyText": "Advanced", "department": "SAP CoE", "yearsOfExp": 5.0, "isCurrent": True},
    {"associateName": "Priya Sharma", "skillName": "ABAP Programming", "categoryName": "SAP Technical", "proficiency": 5, "proficiencyText": "Expert", "department": "SAP Development", "yearsOfExp": 10.0, "isCurrent": True},
    {"associateName": "Priya Sharma", "skillName": "RAP", "categoryName": "SAP Technical", "proficiency": 5, "proficiencyText": "Expert", "department": "SAP Development", "yearsOfExp": 4.0, "isCurrent": True},
    {"associateName": "Priya Sharma", "skillName": "CDS Views", "categoryName": "SAP Technical", "proficiency": 5, "proficiencyText": "Expert", "department": "SAP Development", "yearsOfExp": 6.0, "isCurrent": True},
    {"associateName": "Priya Sharma", "skillName": "SAP Fiori / UI5", "categoryName": "SAP Technical", "proficiency": 4, "proficiencyText": "Advanced", "department": "SAP Development", "yearsOfExp": 5.0, "isCurrent": True},
    {"associateName": "Priya Sharma", "skillName": "OData V2/V4", "categoryName": "SAP Technical", "proficiency": 5, "proficiencyText": "Expert", "department": "SAP Development", "yearsOfExp": 7.0, "isCurrent": True},
    {"associateName": "Priya Sharma", "skillName": "SAP CAP", "categoryName": "SAP BTP & Cloud", "proficiency": 4, "proficiencyText": "Advanced", "department": "SAP Development", "yearsOfExp": 3.0, "isCurrent": True},
    {"associateName": "Priya Sharma", "skillName": "SAP BTP Services", "categoryName": "SAP BTP & Cloud", "proficiency": 4, "proficiencyText": "Advanced", "department": "SAP Development", "yearsOfExp": 3.5, "isCurrent": True},
    {"associateName": "Priya Sharma", "skillName": "SAP CPI", "categoryName": "SAP Integration", "proficiency": 3, "proficiencyText": "Intermediate", "department": "SAP Development", "yearsOfExp": 2.0, "isCurrent": False},
    {"associateName": "Michael Weber", "skillName": "SAP FI", "categoryName": "SAP Functional Modules", "proficiency": 4, "proficiencyText": "Advanced", "department": "SAP CoE", "yearsOfExp": 5.5, "isCurrent": True},
    {"associateName": "Michael Weber", "skillName": "SAP CO", "categoryName": "SAP Functional Modules", "proficiency": 4, "proficiencyText": "Advanced", "department": "SAP CoE", "yearsOfExp": 5.0, "isCurrent": True},
    {"associateName": "Michael Weber", "skillName": "SAP SD", "categoryName": "SAP Functional Modules", "proficiency": 3, "proficiencyText": "Intermediate", "department": "SAP CoE", "yearsOfExp": 3.0, "isCurrent": False},
    {"associateName": "Michael Weber", "skillName": "SAP MM", "categoryName": "SAP Functional Modules", "proficiency": 4, "proficiencyText": "Advanced", "department": "SAP CoE", "yearsOfExp": 4.5, "isCurrent": True},
    {"associateName": "Michael Weber", "skillName": "Embedded Analytics", "categoryName": "SAP Analytics", "proficiency": 3, "proficiencyText": "Intermediate", "department": "SAP CoE", "yearsOfExp": 2.0, "isCurrent": True},
    {"associateName": "Anita Desai", "skillName": "SAP BTP Services", "categoryName": "SAP BTP & Cloud", "proficiency": 4, "proficiencyText": "Advanced", "department": "SAP Development", "yearsOfExp": 4.0, "isCurrent": True},
    {"associateName": "Anita Desai", "skillName": "SAP CAP", "categoryName": "SAP BTP & Cloud", "proficiency": 4, "proficiencyText": "Advanced", "department": "SAP Development", "yearsOfExp": 3.5, "isCurrent": True},
    {"associateName": "Anita Desai", "skillName": "SAP Fiori / UI5", "categoryName": "SAP Technical", "proficiency": 4, "proficiencyText": "Advanced", "department": "SAP Development", "yearsOfExp": 3.0, "isCurrent": True},
    {"associateName": "Anita Desai", "skillName": "ABAP Programming", "categoryName": "SAP Technical", "proficiency": 3, "proficiencyText": "Intermediate", "department": "SAP Development", "yearsOfExp": 2.5, "isCurrent": False},
    {"associateName": "Anita Desai", "skillName": "SAP HANA Cloud", "categoryName": "SAP BTP & Cloud", "proficiency": 3, "proficiencyText": "Intermediate", "department": "SAP Development", "yearsOfExp": 2.0, "isCurrent": True},
    {"associateName": "Anita Desai", "skillName": "SAP API Mgmt", "categoryName": "SAP Integration", "proficiency": 3, "proficiencyText": "Intermediate", "department": "SAP Development", "yearsOfExp": 1.5, "isCurrent": True},
    {"associateName": "Anita Desai", "skillName": "Node.js", "categoryName": "SAP Technical", "proficiency": 4, "proficiencyText": "Advanced", "department": "SAP Development", "yearsOfExp": 4.0, "isCurrent": True},
    {"associateName": "Thomas Mueller", "skillName": "ABAP Programming", "categoryName": "SAP Technical", "proficiency": 5, "proficiencyText": "Expert", "department": "SAP Architecture", "yearsOfExp": 13.0, "isCurrent": True},
    {"associateName": "Thomas Mueller", "skillName": "RAP", "categoryName": "SAP Technical", "proficiency": 5, "proficiencyText": "Expert", "department": "SAP Architecture", "yearsOfExp": 4.0, "isCurrent": True},
    {"associateName": "Thomas Mueller", "skillName": "SAP SD", "categoryName": "SAP Functional Modules", "proficiency": 5, "proficiencyText": "Expert", "department": "SAP Architecture", "yearsOfExp": 12.0, "isCurrent": True},
    {"associateName": "Thomas Mueller", "skillName": "SAP MM", "categoryName": "SAP Functional Modules", "proficiency": 5, "proficiencyText": "Expert", "department": "SAP Architecture", "yearsOfExp": 11.0, "isCurrent": True},
    {"associateName": "Thomas Mueller", "skillName": "SAP FI/CO", "categoryName": "SAP Functional Modules", "proficiency": 4, "proficiencyText": "Advanced", "department": "SAP Architecture", "yearsOfExp": 8.0, "isCurrent": True},
    {"associateName": "Thomas Mueller", "skillName": "SAP BTP", "categoryName": "SAP BTP & Cloud", "proficiency": 4, "proficiencyText": "Advanced", "department": "SAP Architecture", "yearsOfExp": 3.0, "isCurrent": True},
    {"associateName": "Thomas Mueller", "skillName": "SAP EWM", "categoryName": "SAP Extended Modules", "proficiency": 4, "proficiencyText": "Advanced", "department": "SAP Architecture", "yearsOfExp": 6.0, "isCurrent": True},
    {"associateName": "Thomas Mueller", "skillName": "SAP TM", "categoryName": "SAP Extended Modules", "proficiency": 3, "proficiencyText": "Intermediate", "department": "SAP Architecture", "yearsOfExp": 3.0, "isCurrent": False},
    {"associateName": "Thomas Mueller", "skillName": "SAP Activate", "categoryName": "Project Management", "proficiency": 5, "proficiencyText": "Expert", "department": "SAP Architecture", "yearsOfExp": 10.0, "isCurrent": True},
    {"associateName": "Sunita Patel", "skillName": "ABAP Programming", "categoryName": "SAP Technical", "proficiency": 3, "proficiencyText": "Intermediate", "department": "SAP Development", "yearsOfExp": 3.5, "isCurrent": True},
    {"associateName": "Sunita Patel", "skillName": "CDS Views", "categoryName": "SAP Technical", "proficiency": 3, "proficiencyText": "Intermediate", "department": "SAP Development", "yearsOfExp": 2.0, "isCurrent": True},
    {"associateName": "Sunita Patel", "skillName": "RAP", "categoryName": "SAP Technical", "proficiency": 2, "proficiencyText": "Beginner", "department": "SAP Development", "yearsOfExp": 1.0, "isCurrent": True},
    {"associateName": "Sunita Patel", "skillName": "SAP Fiori / UI5", "categoryName": "SAP Technical", "proficiency": 4, "proficiencyText": "Advanced", "department": "SAP Development", "yearsOfExp": 3.0, "isCurrent": True},
    {"associateName": "Hans Schmidt", "skillName": "SAP Basis", "categoryName": "Basis & Security", "proficiency": 5, "proficiencyText": "Expert", "department": "SAP Operations", "yearsOfExp": 9.0, "isCurrent": True},
    {"associateName": "Hans Schmidt", "skillName": "SAP Security", "categoryName": "Basis & Security", "proficiency": 4, "proficiencyText": "Advanced", "department": "SAP Operations", "yearsOfExp": 7.0, "isCurrent": True},
    {"associateName": "Hans Schmidt", "skillName": "SAP GRC", "categoryName": "Basis & Security", "proficiency": 3, "proficiencyText": "Intermediate", "department": "SAP Operations", "yearsOfExp": 3.0, "isCurrent": True},
    {"associateName": "Hans Schmidt", "skillName": "SAP HANA Admin", "categoryName": "SAP BTP & Cloud", "proficiency": 4, "proficiencyText": "Advanced", "department": "SAP Operations", "yearsOfExp": 5.0, "isCurrent": True},
    {"associateName": "Hans Schmidt", "skillName": "SAP Solution Mgr", "categoryName": "SAP Integration", "proficiency": 4, "proficiencyText": "Advanced", "department": "SAP Operations", "yearsOfExp": 6.0, "isCurrent": True},
    {"associateName": "Kavitha Rajan", "skillName": "SAP BW/4HANA", "categoryName": "SAP Analytics", "proficiency": 4, "proficiencyText": "Advanced", "department": "SAP Analytics", "yearsOfExp": 5.0, "isCurrent": True},
    {"associateName": "Kavitha Rajan", "skillName": "SAP Analytics Cloud", "categoryName": "SAP Analytics", "proficiency": 4, "proficiencyText": "Advanced", "department": "SAP Analytics", "yearsOfExp": 3.0, "isCurrent": True},
    {"associateName": "Kavitha Rajan", "skillName": "SAP Datasphere", "categoryName": "SAP Analytics", "proficiency": 3, "proficiencyText": "Intermediate", "department": "SAP Analytics", "yearsOfExp": 1.5, "isCurrent": True},
    {"associateName": "Kavitha Rajan", "skillName": "Embedded Analytics", "categoryName": "SAP Analytics", "proficiency": 4, "proficiencyText": "Advanced", "department": "SAP Analytics", "yearsOfExp": 4.0, "isCurrent": True},
    {"associateName": "Kavitha Rajan", "skillName": "CDS Views", "categoryName": "SAP Technical", "proficiency": 3, "proficiencyText": "Intermediate", "department": "SAP Analytics", "yearsOfExp": 2.5, "isCurrent": True},
    {"associateName": "Kavitha Rajan", "skillName": "ABAP Programming", "categoryName": "SAP Technical", "proficiency": 3, "proficiencyText": "Intermediate", "department": "SAP Analytics", "yearsOfExp": 3.0, "isCurrent": True},
]

# ============================================================
# Compute KPIs
# ============================================================
total_skills = len(skills_data)
active_skills = sum(1 for s in skills_data if s["isCurrent"])
avg_prof = round(sum(s["proficiency"] for s in skills_data) / total_skills, 1)
associates = set(s["associateName"] for s in skills_data)
active_projects = 9  # from our data

# Aggregate by category
from collections import Counter
cat_counts = Counter(s["categoryName"] for s in skills_data)
dept_counts = Counter(s["department"] for s in skills_data)
prof_counts = Counter(s["proficiencyText"] for s in skills_data)

# ============================================================
# Create Dashboard HTML
# ============================================================

# Chart 1: Skills by Category (Bar)
fig1 = go.Figure(go.Bar(
    y=list(cat_counts.keys()),
    x=list(cat_counts.values()),
    orientation='h',
    marker_color=['#1B7FCC', '#2FA0E4', '#5BB8ED', '#91D2F7', '#2B7D2B', '#E78C07', '#BB0000', '#5B2C87'][:len(cat_counts)]
))
fig1.update_layout(title="Skills by Category", height=350, margin=dict(l=20,r=20,t=50,b=20),
                   paper_bgcolor='white', plot_bgcolor='#f8f9fa')

# Chart 2: Proficiency Distribution (Donut)
fig2 = go.Figure(go.Pie(
    labels=list(prof_counts.keys()),
    values=list(prof_counts.values()),
    hole=0.5,
    marker_colors=['#BB0000', '#E78C07', '#F0AB00', '#2B7D2B', '#1B7FCC']
))
fig2.update_layout(title="Proficiency Level Distribution", height=350, margin=dict(l=20,r=20,t=50,b=20))

# Chart 3: Skills by Department (Column)
fig3 = go.Figure(go.Bar(
    x=list(dept_counts.keys()),
    y=list(dept_counts.values()),
    marker_color=['#2B7D2B', '#5BB84D', '#1B7FCC', '#E78C07', '#5B2C87'][:len(dept_counts)]
))
fig3.update_layout(title="Skills by Department", height=350, margin=dict(l=20,r=20,t=50,b=20),
                   paper_bgcolor='white', plot_bgcolor='#f8f9fa')

# Chart 4: Average Proficiency by Associate (Radar-like bar)
assoc_profs = {}
for s in skills_data:
    if s["associateName"] not in assoc_profs:
        assoc_profs[s["associateName"]] = []
    assoc_profs[s["associateName"]].append(s["proficiency"])
avg_by_assoc = {k: round(sum(v)/len(v), 1) for k, v in assoc_profs.items()}

fig4 = go.Figure(go.Bar(
    x=list(avg_by_assoc.values()),
    y=list(avg_by_assoc.keys()),
    orientation='h',
    marker_color=['#1B7FCC' if v >= 4 else '#E78C07' if v >= 3 else '#BB0000' for v in avg_by_assoc.values()],
    text=[f"{v}/5" for v in avg_by_assoc.values()],
    textposition='outside'
))
fig4.update_layout(title="Avg Proficiency by Associate", height=350, margin=dict(l=20,r=20,t=50,b=20),
                   paper_bgcolor='white', plot_bgcolor='#f8f9fa', xaxis_range=[0, 5.5])

# Generate HTML
html_content = f"""<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <title>Skills Analytics Dashboard</title>
    <script src="https://cdn.plot.ly/plotly-2.27.0.min.js"></script>
    <style>
        * {{ box-sizing: border-box; margin: 0; padding: 0; }}
        body {{ font-family: '72', Arial, sans-serif; background: #f0f2f5; padding: 20px; }}
        .header {{ background: linear-gradient(135deg, #354A5F 0%, #1B7FCC 100%); color: white; padding: 24px 32px; border-radius: 12px; margin-bottom: 24px; }}
        .header h1 {{ font-size: 24px; font-weight: 600; }}
        .header p {{ opacity: 0.85; margin-top: 4px; }}
        .kpi-grid {{ display: grid; grid-template-columns: repeat(5, 1fr); gap: 16px; margin-bottom: 24px; }}
        .kpi-card {{ background: white; border-radius: 12px; padding: 20px; text-align: center; box-shadow: 0 2px 8px rgba(0,0,0,0.08); transition: transform 0.2s; }}
        .kpi-card:hover {{ transform: translateY(-2px); box-shadow: 0 4px 16px rgba(0,0,0,0.12); }}
        .kpi-value {{ font-size: 36px; font-weight: 700; color: #354A5F; }}
        .kpi-value.good {{ color: #2B7D2B; }}
        .kpi-value.warn {{ color: #E78C07; }}
        .kpi-value.info {{ color: #1B7FCC; }}
        .kpi-label {{ font-size: 13px; color: #6A6D70; margin-top: 6px; text-transform: uppercase; letter-spacing: 0.5px; }}
        .kpi-sublabel {{ font-size: 11px; color: #999; margin-top: 2px; }}
        .charts-grid {{ display: grid; grid-template-columns: 1fr 1fr; gap: 20px; margin-bottom: 24px; }}
        .chart-card {{ background: white; border-radius: 12px; padding: 16px; box-shadow: 0 2px 8px rgba(0,0,0,0.08); }}
        .chart-card h3 {{ font-size: 14px; color: #354A5F; margin-bottom: 8px; padding-left: 8px; border-left: 3px solid #1B7FCC; }}
        .footer {{ text-align: center; color: #999; font-size: 12px; padding: 16px; }}
        .drill-hint {{ background: #FFF3CD; border: 1px solid #FFC107; border-radius: 8px; padding: 12px 16px; margin-bottom: 20px; font-size: 13px; }}
        .drill-hint strong {{ color: #856404; }}
        @media (max-width: 1200px) {{ .kpi-grid {{ grid-template-columns: repeat(3, 1fr); }} }}
        @media (max-width: 768px) {{ .charts-grid {{ grid-template-columns: 1fr; }} .kpi-grid {{ grid-template-columns: repeat(2, 1fr); }} }}
    </style>
</head>
<body>
    <div class="header">
        <h1>📊 Associate Skills Analytics Dashboard</h1>
        <p>Department Skill Proficiency & Coverage Analysis | Bosch SAP CoE</p>
    </div>

    <div class="kpi-grid">
        <div class="kpi-card">
            <div class="kpi-value info">{total_skills}</div>
            <div class="kpi-label">Total Skills</div>
            <div class="kpi-sublabel">Tracked in system</div>
        </div>
        <div class="kpi-card">
            <div class="kpi-value good">{active_skills}</div>
            <div class="kpi-label">Active Skills</div>
            <div class="kpi-sublabel">Currently in use</div>
        </div>
        <div class="kpi-card">
            <div class="kpi-value warn">{avg_prof}</div>
            <div class="kpi-label">Avg Proficiency</div>
            <div class="kpi-sublabel">Scale 1-5</div>
        </div>
        <div class="kpi-card">
            <div class="kpi-value good">{active_projects}</div>
            <div class="kpi-label">Active Projects</div>
            <div class="kpi-sublabel">Currently ongoing</div>
        </div>
        <div class="kpi-card">
            <div class="kpi-value info">{len(associates)}</div>
            <div class="kpi-label">Associates</div>
            <div class="kpi-sublabel">In department</div>
        </div>
    </div>

    <div class="drill-hint">
        <strong>💡 Drill-down:</strong> Click any chart segment to filter data. In the Fiori app, clicking opens a filtered detail table below.
    </div>

    <div class="charts-grid">
        <div class="chart-card">
            <div id="chart1"></div>
        </div>
        <div class="chart-card">
            <div id="chart2"></div>
        </div>
        <div class="chart-card">
            <div id="chart3"></div>
        </div>
        <div class="chart-card">
            <div id="chart4"></div>
        </div>
    </div>

    <div class="footer">
        <p>Generated from CAP Application: skill-tracker | Service: /odata/v4/skill-analytics | HANA Cloud Ready</p>
    </div>

    <script>
        var chart1Data = {fig1.to_json()};
        var chart2Data = {fig2.to_json()};
        var chart3Data = {fig3.to_json()};
        var chart4Data = {fig4.to_json()};

        Plotly.newPlot('chart1', chart1Data.data, chart1Data.layout, {{responsive: true}});
        Plotly.newPlot('chart2', chart2Data.data, chart2Data.layout, {{responsive: true}});
        Plotly.newPlot('chart3', chart3Data.data, chart3Data.layout, {{responsive: true}});
        Plotly.newPlot('chart4', chart4Data.data, chart4Data.layout, {{responsive: true}});

        // Drill-down handlers
        ['chart1','chart2','chart3','chart4'].forEach(function(id) {{
            document.getElementById(id).on('plotly_click', function(data) {{
                var label = data.points[0].label || data.points[0].y || data.points[0].x;
                alert('🔍 Drill-down: ' + label + '\\n\\nIn the Fiori app, this filters the detail table below to show only matching records.');
            }});
        }});
    </script>
</body>
</html>"""

with open("/workdir/projects/skill-tracker/app/dashboard.html", "w") as f:
    f.write(html_content)

print("✅ Dashboard HTML created at /workdir/projects/skill-tracker/app/dashboard.html")
print(f"KPIs: Total={total_skills}, Active={active_skills}, AvgProf={avg_prof}, Projects={active_projects}")
