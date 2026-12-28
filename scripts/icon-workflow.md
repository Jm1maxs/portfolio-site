# 六件道具的轮廓控制实验

压缩包附带六张 768 × 768 的轮廓图、六个 ComfyUI 的 /prompt 请求体，以及离线生成请求体的 Python 脚本。轮廓来自 Godot 道具渲染对照稿。这里提供工作流模板，尚未在目标模型上推理验证。网站中的试色由浏览器处理，项目成品来自原项目资源。

## 使用方法

1. 本地安装 ComfyUI，准备有使用权限的 SDXL 检查点及与之匹配的 Canny ControlNet。将两个文件分别放到 models/checkpoints 和 models/controlnet。
2. 将 input 下的六张图片复制到 ComfyUI 的 input 目录。在本文件所在目录运行以下命令，按需替换两个模型文件名。脚本仅生成 api 目录下的 JSON 文件。它不联网，也不下载模型。
   
   ```sh
   python icon-workflow.py --model sd_xl_base_1.0.safetensors --control controlnet-canny-sdxl.safetensors --strength 0.8
   ```

3. 启动本地 ComfyUI。在服务端确认模型已加载后，先提交一件道具。JSON 是 API 请求体，供本地服务调用，不能直接当作节点编辑器的画布文件。

   ```sh
   curl -H "Content-Type: application/json" --data-binary "@api/sling.json" http://127.0.0.1:8188/prompt
   ```

4. 结果写入 ComfyUI 的 output/icons 下。先检查弹弓的两根弓臂和弓弦，再提交其余道具。可以保持种子、模型与描述一致，对照 0.5 和 0.8 两档控制强度。
5. 检查多余物体、轮廓断裂、色板一致性和图像来源。抠图后在 32 × 32 网格上精修，再以最近邻放大至 64 × 64 输出带透明通道的图标。最后放回背包尺寸复查。

本包仅用于展示和复现流程，未附带模型权重。项目图像的权利归原权利人所有。