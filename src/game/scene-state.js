// Trạng thái cảnh hiện tại (outdoor_farm | room_home | snow_yard) & hiệu ứng chuyển cảnh mượt
export let currentScene = "outdoor_farm";
export const sceneFade = {
  active: false,
  phase: "out",
  alpha: 0,
  targetScene: null,
  spawnX: 0,
  spawnY: 0,
  spawnDir: "down",
  afterEnter: null,
  snow: null // màn tuyết: { out, in } là tốc độ khép và mở, intro đếm giây từ khi mở hết
};

export function setCurrentScene(scene) {
  currentScene = scene;
}
