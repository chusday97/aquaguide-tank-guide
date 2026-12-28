import { careTopicsData } from '../src/data/careTopicsData';
import { classifyCareGuideTemplate } from '../src/services/care/care-guide-template.service';

const rows = careTopicsData.map(topic => {
  const result = classifyCareGuideTemplate(topic);
  return {
    id: topic.id,
    title: topic.title,
    category: topic.category,
    template: result.template,
    confidence: result.confidence,
    score: result.score,
    runnerUpScore: result.runnerUpScore,
    reasons: result.reasons.join(' / '),
  };
});

const counts = rows.reduce<Record<string, number>>((acc, row) => {
  acc[row.template] = (acc[row.template] || 0) + 1;
  return acc;
}, {});

console.log(JSON.stringify({ total: rows.length, counts, lowConfidence: rows.filter(row => row.confidence === 'low'), rows }, null, 2));
