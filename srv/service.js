const cds = require('@sap/cds');

class SkillAdminService extends cds.ApplicationService {
  init() {
    // Before creating/updating an associate, compute fullName
    this.before(['CREATE', 'UPDATE'], 'Associates', this.computeFullName);

    // After modifying skills, recalculate associate metrics
    this.after(['CREATE', 'UPDATE', 'DELETE'], 'Associates.skills', this.recalculateAssociateMetrics);

    return super.init();
  }

  computeFullName(req) {
    const { firstName, lastName } = req.data;
    if (firstName && lastName) {
      req.data.fullName = `${firstName} ${lastName}`;
    } else if (firstName) {
      req.data.fullName = firstName;
    }
  }

  async recalculateAssociateMetrics(data, req) {
    try {
      const associateId = Array.isArray(data) 
        ? data[0]?.associate_ID 
        : data?.associate_ID;
      
      if (!associateId) return;

      const { Associates } = this.entities;
      const db = cds.db;
      const { Skills } = db.entities('com.bosch.skilltracker');
      
      const skills = await SELECT.from(Skills).where({ associate_ID: associateId });
      const skillCount = skills.length;
      const avgProficiency = skillCount > 0 
        ? (skills.reduce((sum, s) => sum + (s.proficiency || 0), 0) / skillCount).toFixed(1)
        : 0;

      await UPDATE(Associates, associateId).with({
        skillCount: skillCount,
        avgProficiency: parseFloat(avgProficiency)
      });
    } catch (err) {
      console.error('Error recalculating metrics:', err.message);
    }
  }
}

module.exports = SkillAdminService;
