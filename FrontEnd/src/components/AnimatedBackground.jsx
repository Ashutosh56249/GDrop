import { useEffect, useRef } from 'react';

export default function AnimatedBackground() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');

    let animId;
    let t = 0;
    
    const mouse = { x: -1000, y: -1000 };

    const handleMouseMove = (e) => {
      mouse.x = e.clientX;
      mouse.y = e.clientY;
    };
    
    const handleMouseOut = () => {
      mouse.x = -1000;
      mouse.y = -1000;
    };
    
    window.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseout', handleMouseOut);

    // --- Particles ---
    const PARTICLE_COUNT = 80;
    const particles = [];

    function resize() {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    }

    function initParticles() {
      particles.length = 0;
      for (let i = 0; i < PARTICLE_COUNT; i++) {
        particles.push({
          x: Math.random() * canvas.width,
          y: Math.random() * canvas.height,
          originX: Math.random() * canvas.width,
          originY: Math.random() * canvas.height,
          vx: (Math.random() - 0.5) * 0.4,
          vy: (Math.random() - 0.5) * 0.4,
          r: Math.random() * 2 + 0.5,
          color: Math.random() > 0.5 ? '139, 92, 246' : '59, 130, 246', // Purple or Blue
        });
      }
    }

    function drawRadarRings() {
      const centerX = canvas.width / 2;
      const centerY = canvas.height / 2;
      const maxRadius = Math.max(canvas.width, canvas.height) * 0.7;
      
      // Draw 4 expanding rings continuously
      for (let i = 0; i < 4; i++) {
        const period = 6000; // 6 seconds per cycle
        const progress = ((t + (period / 4) * i) % period) / period;
        
        // Easing for smooth expansion
        const easeOut = 1 - Math.pow(1 - progress, 3);
        const radius = easeOut * maxRadius;
        const opacity = (1 - progress) * 0.12; // Fades out as it expands
        
        ctx.beginPath();
        ctx.arc(centerX, centerY, radius, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(139, 92, 246, ${opacity})`;
        ctx.lineWidth = 1.5;
        ctx.stroke();
      }
    }

    function drawParticles() {
      const maxDist = 150;
      const mouseRepelRadius = 180;
      
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        
        // Normal drift
        p.x += p.vx;
        p.y += p.vy;

        // Wrap around edges cleanly
        if (p.x < 0) p.x = canvas.width;
        if (p.x > canvas.width) p.x = 0;
        if (p.y < 0) p.y = canvas.height;
        if (p.y > canvas.height) p.y = 0;

        // Smooth Repulsion from mouse for a premium "fluid" feel
        const dx = p.x - mouse.x;
        const dy = p.y - mouse.y;
        const distToMouse = Math.sqrt(dx * dx + dy * dy);
        
        if (distToMouse < mouseRepelRadius) {
          const force = (mouseRepelRadius - distToMouse) / mouseRepelRadius;
          // Pushes particles away gently
          p.x += (dx / distToMouse) * force * 3;
          p.y += (dy / distToMouse) * force * 3;
          
          // Draw connection to mouse with a bright glowing laser effect
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(mouse.x, mouse.y);
          ctx.strokeStyle = `rgba(${p.color}, ${force * 0.5})`;
          ctx.lineWidth = force * 1.5;
          ctx.stroke();
        }

        // Draw particle dot
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${p.color}, 0.6)`;
        ctx.fill();

        // Connect nearby particles (Network effect)
        for (let j = i + 1; j < particles.length; j++) {
          const p2 = particles[j];
          const dx2 = p.x - p2.x;
          const dy2 = p.y - p2.y;
          const dist2 = Math.sqrt(dx2 * dx2 + dy2 * dy2);
          
          if (dist2 < maxDist) {
            const alpha = (1 - dist2 / maxDist) * 0.15;
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(p2.x, p2.y);
            ctx.strokeStyle = `rgba(148, 163, 184, ${alpha})`;
            ctx.lineWidth = 1;
            ctx.stroke();
          }
        }
      }
    }

    function drawAmbientGlows() {
      // Very soft, slow-moving ambient glows
      const time = t * 0.0002;
      
      const cx1 = canvas.width * 0.2 + Math.sin(time) * 200;
      const cy1 = canvas.height * 0.2 + Math.cos(time * 0.8) * 200;
      const r1 = Math.max(canvas.width, canvas.height) * 0.6;
      
      const cx2 = canvas.width * 0.8 + Math.cos(time * 1.2) * 200;
      const cy2 = canvas.height * 0.8 + Math.sin(time * 0.9) * 200;
      const r2 = Math.max(canvas.width, canvas.height) * 0.6;

      const grad1 = ctx.createRadialGradient(cx1, cy1, 0, cx1, cy1, r1);
      grad1.addColorStop(0, 'rgba(238, 242, 255, 1)'); // Soft indigo tint
      grad1.addColorStop(1, 'rgba(248, 250, 252, 0)');

      const grad2 = ctx.createRadialGradient(cx2, cy2, 0, cx2, cy2, r2);
      grad2.addColorStop(0, 'rgba(250, 245, 255, 1)'); // Soft purple tint
      grad2.addColorStop(1, 'rgba(248, 250, 252, 0)');

      ctx.fillStyle = grad1;
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.fillStyle = grad2;
      ctx.fillRect(0, 0, canvas.width, canvas.height);
    }

    function frame() {
      t = performance.now();

      // Base solid soft color (slate-50)
      ctx.fillStyle = '#f8fafc'; 
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      drawAmbientGlows();
      drawRadarRings();
      drawParticles();

      animId = requestAnimationFrame(frame);
    }

    resize();
    initParticles();
    frame();

    const handleResize = () => {
      resize();
      initParticles();
    };
    window.addEventListener('resize', handleResize);

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseout', handleMouseOut);
    };
  }, []);

  return (
    <div className="bg-canvas">
      <canvas ref={canvasRef} />
    </div>
  );
}
