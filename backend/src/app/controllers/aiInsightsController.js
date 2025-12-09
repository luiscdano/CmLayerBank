import financialAnalysisService from '../services/financialAnalysisService.js';

export const getInsights = async (req, res) => {
  try {
    const snapshot = await financialAnalysisService.getSnapshot(req.user.id);
    // Generar sugerencias simples basadas en alertas y categorías
    const suggestions = [];
    if (snapshot.summary.net < 0) {
      suggestions.push('Activa autosave o reduce gastos en la categoría principal.');
    }
    const topCategory = snapshot.categories?.[0];
    if (topCategory && topCategory.total > snapshot.summary.income * 0.3) {
      suggestions.push(`Revisa gastos en ${topCategory.name}, representan parte importante de tu flujo.`);
    }
    if (!suggestions.length) {
      suggestions.push('Buen comportamiento. Considera invertir excedentes o activar metas automáticas.');
    }

    return res.json({
      summary: snapshot.summary,
      categories: snapshot.categories,
      merchants: snapshot.merchants,
      alerts: snapshot.alerts,
      flags: snapshot.flags,
      suggestions,
      availableCategories: snapshot.availableCategories
    });
  } catch (error) {
    return res.status(error.status || 500).json({ message: error.message || 'Error en insights' });
  }
};
