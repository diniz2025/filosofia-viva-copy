import React from 'react';

export default function Layout({ children }) {
  return (
    <div>
      <style>{`
        :root {
          --retro-orange: #D97638;
          --retro-burnt: #C85A3A;
          --retro-mustard: #D9A441;
          --retro-olive: #8B956D;
          --retro-sage: #7A9B7F;
          --retro-teal: #4A7C7E;
          --retro-blue: #5B7C99;
          --retro-coral: #D97373;
          --retro-salmon: #E39477;
          --retro-beige: #E5D4C1;
          --retro-brown: #8B6F47;
          --retro-cream: #F5EFE6;
        }

        body {
          background: linear-gradient(135deg, #F5EFE6 0%, #E5D4C1 50%, #D9C4A8 100%);
        }

        .clay-card {
          border-radius: 24px;
          box-shadow: 
            8px 8px 16px rgba(139, 111, 71, 0.15),
            -8px -8px 16px rgba(255, 255, 255, 0.7),
            inset 2px 2px 4px rgba(255, 255, 255, 0.3);
          transition: all 0.3s ease;
        }

        .clay-card:hover {
          box-shadow: 
            12px 12px 24px rgba(139, 111, 71, 0.2),
            -12px -12px 24px rgba(255, 255, 255, 0.8),
            inset 2px 2px 4px rgba(255, 255, 255, 0.3);
        }

        .clay-button {
          box-shadow: 
            4px 4px 8px rgba(139, 111, 71, 0.25),
            -4px -4px 8px rgba(255, 255, 255, 0.9),
            inset 1px 1px 2px rgba(255, 255, 255, 0.5);
        }

        .clay-button:active {
          box-shadow: 
            inset 4px 4px 8px rgba(139, 111, 71, 0.2),
            inset -2px -2px 4px rgba(255, 255, 255, 0.5);
        }

        .clay-inset {
          box-shadow: 
            inset 4px 4px 8px rgba(139, 111, 71, 0.1),
            inset -4px -4px 8px rgba(255, 255, 255, 0.8);
        }

        .clay-icon {
          width: 60px;
          height: 60px;
          border-radius: 20px;
          display: flex;
          align-items: center;
          justify-content: center;
          box-shadow: 
            6px 6px 12px rgba(139, 111, 71, 0.2),
            -6px -6px 12px rgba(255, 255, 255, 0.9),
            inset 1px 1px 2px rgba(255, 255, 255, 0.4);
          transition: transform 0.3s ease;
        }

        .clay-icon:hover {
          transform: scale(1.05);
        }

        .clay-icon-small {
          width: 40px;
          height: 40px;
          border-radius: 14px;
          display: flex;
          align-items: center;
          justify-content: center;
          box-shadow: 
            4px 4px 8px rgba(139, 111, 71, 0.2),
            -4px -4px 8px rgba(255, 255, 255, 0.9),
            inset 1px 1px 2px rgba(255, 255, 255, 0.4);
        }

        .clay-pill {
          box-shadow: 
            4px 4px 8px rgba(139, 111, 71, 0.15),
            -4px -4px 8px rgba(255, 255, 255, 0.8);
        }

        .clay-pill:hover {
          transform: scale(1.05);
        }

        .clay-bullet {
          width: 8px;
          height: 8px;
          border-radius: 4px;
          display: inline-block;
          margin-top: 8px;
          box-shadow: 
            2px 2px 4px rgba(139, 111, 71, 0.3),
            -1px -1px 2px rgba(255, 255, 255, 0.9);
        }

        .clay-tag {
          box-shadow: 
            2px 2px 4px rgba(139, 111, 71, 0.2),
            -2px -2px 4px rgba(255, 255, 255, 0.8);
        }

        .clay-link {
          box-shadow: 
            3px 3px 6px rgba(139, 111, 71, 0.15),
            -3px -3px 6px rgba(255, 255, 255, 0.7);
        }

        .clay-loader {
          width: 50px;
          height: 50px;
          border-radius: 50%;
          background: conic-gradient(from 0deg, var(--retro-orange), var(--retro-olive), var(--retro-teal), var(--retro-coral), var(--retro-orange));
          animation: rotate 1.5s linear infinite;
          box-shadow: 
            4px 4px 8px rgba(139, 111, 71, 0.3),
            -4px -4px 8px rgba(255, 255, 255, 0.9);
        }

        @keyframes rotate {
          to { transform: rotate(360deg); }
        }
      `}</style>
      {children}
    </div>
  );
}