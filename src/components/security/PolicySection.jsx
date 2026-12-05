import React from 'react';

export default function PolicySection({ section }) {
  return (
    <section className="clay-card bg-white/70 p-6 space-y-3">
      <h2 className="text-xl font-bold text-gray-800">{section.title}</h2>
      {section.paragraphs.map((text, idx) => (
        <p key={idx} className="text-gray-700 leading-relaxed">{text}</p>
      ))}
      {section.items && (
        <ul className="list-disc pl-6 space-y-2 text-gray-700">
          {section.items.map((item, idx) => (
            <li key={idx}>{item}</li>
          ))}
        </ul>
      )}
    </section>
  );
}