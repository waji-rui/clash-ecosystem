// 核心数据类型

/** 生物基因组：决定外观的全部维度（连续 + 离散组合 => 天文级随机空间） */
export interface Genome {
  shapeSeed: number;   // 轮廓噪声种子（连续）
  bumps: number;       // 3..7 凸起瓣数
  eyeCount: number;    // 0..3 眼睛数
  eyeSize: number;     // 0.16..0.36 眼睛大小（相对半径）
  eyeSpacing: number;  // -0.7..0.7 眼距
  pupil: number;       // 0.2..1 瞳孔追随强度
  mouth: number;       // 0 无 1 笑 2 圆 3 吐舌 4 平
  limbs: number;       // 0..4 小肢体
  accessory: number;   // 0 无 1 帽 2 蝴蝶结 3 光环 4 尖刺 5 触角
  bodyColor: number;   // 调色板索引
  eyeColor: number;
  accentColor: number;
  hueJitter: number;   // -1..1 明度抖动（突变）
}

export interface Cell {
  id: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  energy: number;
  maxEnergy: number;
  generation: number;
  age: number;
  genome: Genome;
  species: number;   // 亲和组（= bodyColor），同组才融合
  fade: number;      // 1 正常，<1 濒死淡出
  bornAt: number;
}

export interface Food {
  x: number;
  y: number;
  r: number;
  energy: number;
  pulse: number;
}

export interface EcosystemParams {
  temp: number;     // 0.2..2 速度
  cohesion: number; // 0..1 聚散
  breed: number;    // 0..1 繁衍速率
  feed: number;     // 0..1 自动投喂
}

export interface EcosystemStats {
  population: number;
  maxGeneration: number;
  avgEnergy: number;
  dominant: number;  // 主导色索引，-1 为空
  caught: number;
}

export interface Palette {
  id: string;
  name: string;
  colors: string[];  // 4~5 个撞色
  bg: string;        // 画布背景
  ink: string;       // 粗描边墨色
  predation: [number, number][]; // [猎物索引, 捕食者索引]
}
