import * as THREE from "three";
import { shaderMaterial } from "@react-three/drei";
import { extend } from "@react-three/fiber";
import vertexShader from "@/shaders/holocard.vert";
import fragmentShader from "@/shaders/holocard.frag";

// --- EDITORIAL 4:5 CARD SHADER MATERIAL ---
const HoloCardMaterial = shaderMaterial(
  {
    uTime: 0,
    uTexture: new THREE.Texture(),
    uOpacity: 1,
    uActive: 0,
    uHover: 0,
  },
  vertexShader,
  fragmentShader
);

// Extend so R3F recognizes <holoCardMaterial />
extend({ HoloCardMaterial });

export default HoloCardMaterial;
