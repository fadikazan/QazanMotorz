'use client';

import { useEffect, useRef, useState } from 'react';
import { Pause, Play, RotateCcw, View } from 'lucide-react';
import * as THREE from 'three';

type Props = {
  /** مسار ملف equirectangular: mp4/webm أو jpg/png */
  src: string;
  poster?: string;
  title?: string;
  isEn?: boolean;
};

function isImageSrc(src: string) {
  return /\.(jpe?g|png|webp)(\?|$)/i.test(src);
}

/**
 * مشغّل VR 360° ذاتي الاستضافة — فيديو أو صورة equirectangular من الموقع.
 */
export function Vr360Player({ src, poster, title, isEn = false }: Props) {
  const mountRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const viewRef = useRef({ lon: 0, lat: 0 });
  const asImage = isImageSrc(src);
  const [playing, setPlaying] = useState(asImage);
  const [ready, setReady] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;

    let disposed = false;
    let raf = 0;
    let dragging = false;
    let lastX = 0;
    let lastY = 0;
    viewRef.current = { lon: 0, lat: 0 };
    setReady(false);
    setError(null);
    setPlaying(asImage);

    const width = mount.clientWidth || 640;
    const height = mount.clientHeight || 360;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(75, width / height, 0.1, 1100);
    const lookAt = new THREE.Vector3();

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.domElement.className = 'h-full w-full touch-none';
    mount.appendChild(renderer.domElement);

    const geometry = new THREE.SphereGeometry(500, 60, 40);
    geometry.scale(-1, 1, 1);
    const material = new THREE.MeshBasicMaterial();
    const mesh = new THREE.Mesh(geometry, material);
    scene.add(mesh);

    let texture: THREE.Texture | null = null;
    let video: HTMLVideoElement | null = null;

    function finishReady() {
      if (!disposed) setReady(true);
    }

    if (asImage) {
      const loader = new THREE.TextureLoader();
      loader.setCrossOrigin('anonymous');
      loader.load(
        src,
        (tex) => {
          if (disposed) {
            tex.dispose();
            return;
          }
          tex.colorSpace = THREE.SRGBColorSpace;
          tex.minFilter = THREE.LinearFilter;
          tex.magFilter = THREE.LinearFilter;
          texture = tex;
          material.map = tex;
          material.needsUpdate = true;
          finishReady();
        },
        undefined,
        () => {
          if (!disposed) setError(isEn ? 'Could not load 360° scene.' : 'تعذّر تحميل مشهد 360°.');
        },
      );
    } else {
      video = document.createElement('video');
      videoRef.current = video;
      video.src = src;
      video.crossOrigin = 'anonymous';
      video.loop = true;
      video.muted = true;
      video.playsInline = true;
      video.preload = 'auto';
      if (poster) video.poster = poster;

      const onCanPlay = () => finishReady();
      const onError = () => {
        if (!disposed) setError(isEn ? 'Could not load 360° video.' : 'تعذّر تحميل فيديو 360°.');
      };
      video.addEventListener('canplay', onCanPlay);
      video.addEventListener('error', onError);
      video.load();

      const vt = new THREE.VideoTexture(video);
      vt.colorSpace = THREE.SRGBColorSpace;
      vt.minFilter = THREE.LinearFilter;
      vt.magFilter = THREE.LinearFilter;
      texture = vt;
      material.map = vt;
      material.needsUpdate = true;

      (video as HTMLVideoElement & { __cleanup?: () => void }).__cleanup = () => {
        video?.removeEventListener('canplay', onCanPlay);
        video?.removeEventListener('error', onError);
      };
    }

    function updateCamera() {
      const { lon, lat } = viewRef.current;
      const clampedLat = Math.max(-85, Math.min(85, lat));
      viewRef.current.lat = clampedLat;
      const phi = THREE.MathUtils.degToRad(90 - clampedLat);
      const theta = THREE.MathUtils.degToRad(lon);
      lookAt.x = 500 * Math.sin(phi) * Math.cos(theta);
      lookAt.y = 500 * Math.cos(phi);
      lookAt.z = 500 * Math.sin(phi) * Math.sin(theta);
      camera.lookAt(lookAt);
    }

    function onPointerDown(e: PointerEvent) {
      dragging = true;
      lastX = e.clientX;
      lastY = e.clientY;
      renderer.domElement.setPointerCapture(e.pointerId);
    }
    function onPointerMove(e: PointerEvent) {
      if (!dragging) return;
      const dx = e.clientX - lastX;
      const dy = e.clientY - lastY;
      lastX = e.clientX;
      lastY = e.clientY;
      viewRef.current.lon -= dx * 0.15;
      viewRef.current.lat += dy * 0.1;
    }
    function onPointerUp(e: PointerEvent) {
      dragging = false;
      try {
        renderer.domElement.releasePointerCapture(e.pointerId);
      } catch {
        /* ignore */
      }
    }

    const canvas = renderer.domElement;
    canvas.addEventListener('pointerdown', onPointerDown);
    canvas.addEventListener('pointermove', onPointerMove);
    canvas.addEventListener('pointerup', onPointerUp);
    canvas.addEventListener('pointercancel', onPointerUp);
    canvas.addEventListener('pointerleave', onPointerUp);

    function onResize() {
      if (!mount) return;
      const w = mount.clientWidth || 640;
      const h = mount.clientHeight || 360;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    }
    const ro = new ResizeObserver(onResize);
    ro.observe(mount);

    function animate() {
      raf = requestAnimationFrame(animate);
      updateCamera();
      if (texture && !asImage) texture.needsUpdate = true;
      renderer.render(scene, camera);
    }
    animate();

    return () => {
      disposed = true;
      cancelAnimationFrame(raf);
      ro.disconnect();
      canvas.removeEventListener('pointerdown', onPointerDown);
      canvas.removeEventListener('pointermove', onPointerMove);
      canvas.removeEventListener('pointerup', onPointerUp);
      canvas.removeEventListener('pointercancel', onPointerUp);
      canvas.removeEventListener('pointerleave', onPointerUp);
      if (video) {
        const cleanup = (video as HTMLVideoElement & { __cleanup?: () => void }).__cleanup;
        cleanup?.();
        video.pause();
        video.removeAttribute('src');
        video.load();
      }
      geometry.dispose();
      material.dispose();
      texture?.dispose();
      renderer.dispose();
      if (canvas.parentNode === mount) mount.removeChild(canvas);
      videoRef.current = null;
    };
  }, [src, poster, isEn, asImage]);

  async function togglePlay() {
    if (asImage) return;
    const video = videoRef.current;
    if (!video) return;
    try {
      if (video.paused) {
        await video.play();
        setPlaying(true);
      } else {
        video.pause();
        setPlaying(false);
      }
    } catch {
      setError(isEn ? 'Playback blocked — tap play again.' : 'التشغيل محظور — اضغط تشغيل مرة أخرى.');
    }
  }

  function resetView() {
    viewRef.current = { lon: 0, lat: 0 };
    const video = videoRef.current;
    if (video) video.currentTime = 0;
  }

  return (
    <div className="relative overflow-hidden rounded-2xl bg-black">
      <div
        ref={mountRef}
        className="relative aspect-[16/9] w-full cursor-grab active:cursor-grabbing sm:aspect-[4/3]"
        role="img"
        aria-label={title || (isEn ? 'VR 360° scene' : 'مشهد VR 360°')}
      />

      <div className="pointer-events-none absolute start-3 top-3 z-[1] inline-flex items-center gap-1.5 rounded-full border border-accent/40 bg-surface/85 px-3 py-1 text-[11px] font-semibold text-accent backdrop-blur">
        <View className="h-3.5 w-3.5" />
        {isEn ? 'VR 360° — car workshop scene' : 'VR 360° — مشهد ورشة سيارات'}
      </div>

      <div className="absolute inset-x-0 bottom-0 z-[1] flex flex-wrap items-center gap-2 bg-gradient-to-t from-black/80 to-transparent p-3 pt-10">
        {!asImage && (
          <button
            type="button"
            onClick={togglePlay}
            disabled={!ready && !error}
            className="pointer-events-auto inline-flex items-center gap-1.5 rounded-full border border-accent/40 bg-surface/90 px-3 py-1.5 text-xs font-bold text-accent backdrop-blur disabled:opacity-50"
          >
            {playing ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
            {playing ? (isEn ? 'Pause' : 'إيقاف') : isEn ? 'Play' : 'تشغيل'}
          </button>
        )}
        <button
          type="button"
          onClick={resetView}
          className="pointer-events-auto inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-black/50 px-3 py-1.5 text-xs font-semibold text-white/90 backdrop-blur"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          {isEn ? 'Reset view' : 'إعادة المنظور'}
        </button>
        <p className="pointer-events-none text-[11px] text-white/70">
          {isEn ? 'Drag to look around the garage' : 'اسحب للنظر داخل الورشة'}
        </p>
      </div>

      {!ready && !error && (
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center bg-black/40 text-sm text-white/80">
          {isEn ? 'Loading 360°…' : 'جاري تحميل 360°…'}
        </div>
      )}
      {error && (
        <div className="absolute inset-x-3 bottom-16 rounded-xl border border-rose-500/40 bg-rose-500/15 px-3 py-2 text-xs text-rose-200">
          {error}
        </div>
      )}
    </div>
  );
}
