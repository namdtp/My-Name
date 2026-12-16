// Trạng thái cảnh hiện tại (outdoor_farm | room_home) & hiệu ứng chuyển cảnh mượt
export let currentScene = "outdoor_farm";
export const sceneFade = {
  active: false,
  phase: "out",
  alpha: 0,
  targetScene: null,
  spawnX: 0,
  spawnY: 0,
  spawnDir: "down",
  afterEnter: null
};

export function setCurrentScene(scene) {
  currentScene = scene;
}
