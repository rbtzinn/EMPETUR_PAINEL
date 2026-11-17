import { useRef, useState } from "react";

export function useDraggableButton() {
  const [posicaoY, setPosicaoY] = useState(null);
  const inicio = useRef(null);
  const arrastou = useRef(false);

  const finalizarArraste = () => {
    inicio.current = null;
  };

  const eventos = {
    onPointerDown(event) {
      if (!event.isPrimary || event.button !== 0) return;

      const topo = event.currentTarget.getBoundingClientRect().top;
      inicio.current = { ponteiro: event.clientY, topo };
      arrastou.current = false;
      event.currentTarget.setPointerCapture(event.pointerId);
    },
    onPointerMove(event) {
      if (!event.isPrimary || !inicio.current) return;

      const delta = event.clientY - inicio.current.ponteiro;
      if (!arrastou.current && Math.abs(delta) <= 5) return;

      arrastou.current = true;
      const limite = window.innerHeight - event.currentTarget.offsetHeight - 12;
      setPosicaoY(Math.max(12, Math.min(inicio.current.topo + delta, limite)));
    },
    onPointerUp: finalizarArraste,
    onPointerCancel: finalizarArraste,
    onLostPointerCapture: finalizarArraste,
  };

  return { posicaoY, eventos, arrastou };
}
