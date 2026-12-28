"""Build an optional ComfyUI API batch on disk. No network access or model downloads."""
import argparse
import json
from pathlib import Path

NAMES = [
    ("peach_wood_stick", "a golden peach wood sword with red grip"),
    ("pickaxe", "an iron pickaxe with a brown wood handle"),
    ("sling", "a pale ivory Y-shaped slingshot with an indigo band"),
    ("musket", "a long indigo matchlock musket with a bronze barrel"),
    ("firework_grenade", "a red cylindrical firework launcher with gold trim"),
    ("firecracker_string", "a string of vermilion firecrackers tied with a gold knot"),
]


def graph(key, desc, model, control, strength, seed):
    def node(kind, **inputs):
        return {"class_type": kind, "inputs": inputs}
    return {
        "1": node("CheckpointLoaderSimple", ckpt_name=model),
        "2": node("LoadImage", image=key + "_edge.png"),
        "3": node("ControlNetLoader", control_net_name=control),
        "4": node("CLIPTextEncode", clip=["1", 1], text=f"single inventory icon of {desc}, Chinese fantasy, crisp pixel art, strong silhouette, dark violet outline, amber highlights, centered, solid white background"),
        "5": node("CLIPTextEncode", clip=["1", 1], text="letters, text, watermark, hand, character, duplicate, cropped, shadow, gradients, background scenery"),
        "6": node("ControlNetApplyAdvanced", positive=["4", 0], negative=["5", 0], image=["2", 0], control_net=["3", 0], strength=strength, start_percent=0.0, end_percent=0.85),
        "7": node("EmptyLatentImage", width=768, height=768, batch_size=1),
        "8": node("KSampler", seed=seed, steps=24, cfg=6.0, sampler_name="euler", scheduler="normal", denoise=1.0, model=["1", 0], positive=["6", 0], negative=["6", 1], latent_image=["7", 0]),
        "9": node("VAEDecode", samples=["8", 0], vae=["1", 2]),
        "10": node("SaveImage", images=["9", 0], filename_prefix="icons/" + key),
    }


def build(folder, model, control, strength, seed):
    target = folder / "api"
    target.mkdir(parents=True, exist_ok=True)
    for key, desc in NAMES:
        if not (folder / "input" / (key + "_edge.png")).is_file():
            raise FileNotFoundError(key)
        prompt = graph(key, desc, model, control, strength, seed)
        (target / (key + ".json")).write_text(json.dumps({"prompt": prompt}, indent=2), encoding="utf8")


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--model", default="sd_xl_base_1.0.safetensors")
    parser.add_argument("--control", default="controlnet-canny-sdxl.safetensors")
    parser.add_argument("--strength", type=float, default=0.8)
    parser.add_argument("--seed", type=int, default=4206)
    args = parser.parse_args()
    build(Path(__file__).resolve().parent, args.model, args.control, args.strength, args.seed)