import React from 'react';

const StageTimeline = ({ activeStage, prediction }) => {
  const isMalignant = prediction === 'Malignant';

  const malignantNodes = [
    { label: 'Stage I', match: 'Stage I' },
    { label: 'Stage II', match: 'Stage II' },
    { label: 'Stage III', match: 'Stage III' },
    { label: 'Stage IV', match: 'Stage IV' }
  ];

  const benignNodes = [
    { label: 'Baseline', match: 'Baseline' },
    { label: '3-Mo Audit', match: '3-Month Audit' },
    { label: '6-Mo Audit', match: '6-Month Audit' },
    { label: 'Surveillance', match: 'Surveillance' }
  ];

  const nodes = isMalignant ? malignantNodes : benignNodes;
  
  // Helper to determine status
  const getNodeStatus = (index) => {
    if (!isMalignant) {
      // For benign/normal surveillance, show active first 2 nodes
      if (index === 0) return 'active';
      if (index === 1 && prediction === 'Benign') return 'active';
      return 'passed';
    }

    const activeIndex = nodes.findIndex(n => activeStage.includes(n.match));
    if (activeIndex === -1) return 'passed';
    if (index === activeIndex) return 'active';
    if (index < activeIndex) return 'passed';
    return 'pending';
  };

  return (
    <div className="stage-timeline-container">
      <h4 style={{
        fontSize: '0.85rem',
        fontWeight: 700,
        color: 'var(--hospital-text-secondary)',
        marginBottom: '0.25rem'
      }}>
        {isMalignant ? 'Pathological Stage Progression' : 'Surveillance Action Path'}
      </h4>
      
      <div className="stage-timeline">
        {nodes.map((node, index) => {
          const status = getNodeStatus(index);
          let statusClass = '';
          if (status === 'active') statusClass = 'active';
          if (status === 'passed') statusClass = 'passed';

          return (
            <div key={node.label} className={`stage-node ${statusClass}`}>
              <div className="stage-dot">
                {isMalignant ? (index + 1) : (index === 0 ? 'B' : (index === 1 ? '3M' : (index === 2 ? '6M' : 'S')))}
              </div>
              <div className="stage-node-label">{node.label}</div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default StageTimeline;
