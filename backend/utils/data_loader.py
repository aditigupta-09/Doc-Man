import os
import pandas as pd
import torch
from torch.utils.data import Dataset
from .preprocess import preprocess_image, get_image_tensor

class DisasterDataset(Dataset):
    def __init__(self, csv_file, root_dir, target_size=(256, 256)):
        self.df = pd.read_csv(csv_file)
        self.root_dir = root_dir
        self.target_size = target_size
        self.label_map = {
            'no-damage': 0,
            'minor': 1,
            'major': 2,
            'destroyed': 3
        }

    def __len__(self):
        return len(self.df)

    def __getitem__(self, idx):
        row = self.df.iloc[idx]
        
        pre_path = os.path.join(self.root_dir, row['pre_image_path'])
        post_path = os.path.join(self.root_dir, row['post_image_path'])
        
        # Load and preprocess
        pre_img = preprocess_image(pre_path, self.target_size)
        post_img = preprocess_image(post_path, self.target_size)
        
        # Convert to tensor
        pre_tensor = get_image_tensor(pre_img)
        post_tensor = get_image_tensor(post_img)
        
        # Concatenate pre/post for segmentation model (6 channels)
        seg_input = torch.cat([pre_tensor, post_tensor], dim=0)
        
        label_str = row['label']
        label = self.label_map.get(label_str, 0)
        
        disaster_type = row['disaster_type']
        text_prompt = row['text_prompt']
        
        # Mock text embedding (using standard size 768)
        # In a real environment, we would encode text using DistilBERT tokenizer & model
        text_emb = torch.randn(768)
        
        return {
            "seg_input": seg_input,
            "pre_tensor": pre_tensor,
            "post_tensor": post_tensor,
            "label": torch.tensor(label, dtype=torch.long),
            "disaster_type": disaster_type,
            "text_prompt": text_prompt,
            "text_embedding": text_emb
        }
