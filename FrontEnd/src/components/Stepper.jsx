import React from 'react';

export default function Stepper({ currentStep }) {
  const steps = [
    { num: 1, label: 'Upload' },
    { num: 2, label: 'Configure' },
    { num: 3, label: 'Share' },
  ];

  return (
    <div className="stepper-container">
      {steps.map((step, index) => {
        const isActive = step.num === currentStep;
        const isPast = step.num < currentStep;
        
        let circleClass = 'stepper-circle';
        if (isActive) circleClass += ' active';
        else if (isPast) circleClass += ' past';

        return (
          <React.Fragment key={step.num}>
            <div className={`stepper-item ${isActive ? 'active' : ''} ${isPast ? 'past' : ''}`}>
              <div className={circleClass}>{step.num}</div>
              <span className="stepper-label">{step.label}</span>
            </div>
            {index < steps.length - 1 && (
              <div className="stepper-line" />
            )}
          </React.Fragment>
        );
      })}
    </div>
  );
}
