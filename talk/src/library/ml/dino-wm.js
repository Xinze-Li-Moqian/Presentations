export default {
  kind: 'Model',
  label: 'DINO-WM',
  topics: ['world-models'],
  short: 'A world model whose encoder is a frozen, pretrained DINOv2; only the dynamics on top is learned, and it plans in that embedding space.',
  refs: ['dino-wm-2025'],
};
