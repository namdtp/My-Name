import { makeOffscreen } from "./terrain.js";

// Một tư thế chỉ dùng tọa độ nguyên. Giữ tên, lời thoại và hiệu ứng ngoài ảnh.
// Khi đầy, tái sử dụng mặt vẽ cũ nhất thay vì cấp phát thêm canvas khi đổi đồ.
export function poseCache(width, height, limit) {
  const poses = new Map();
  return (key, paint) => {
    let image = poses.get(key);
    if (image) return image;
    if (poses.size === limit) {
      const oldest = poses.keys().next().value;
      image = poses.get(oldest);
      poses.delete(oldest);
      image.getContext("2d").clearRect(0, 0, width, height);
    } else {
      image = makeOffscreen(width, height);
    }
    paint(image.getContext("2d"));
    poses.set(key, image);
    return image;
  };
}
