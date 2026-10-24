import torch
import torch.nn as nn
import torchvision.models as models

class MultimodalDamageClassifier(nn.Module):
    def __init__(self, num_classes=4, use_pretrained=True):
        super(MultimodalDamageClassifier, self).__init__()
        
        # Image Feature Extractor (ResNet-18)
        # We share weights or have dual encoders. Let's use a shared encoder for pre and post crops
        resnet = models.resnet18(pretrained=use_pretrained)
        self.image_encoder = nn.Sequential(*list(resnet.children())[:-1]) # Output shape: (batch, 512, 1, 1)
        
        # Dimensions: 512 for pre, 512 for post => 1024 visual features
        visual_feature_dim = 512 * 2
        
        # Text Feature Extractor (Fallback embedding if transformers isn't used, or compatible size)
        # Text context features will have dimension 768 (standard DistilBERT/BERT hidden size)
        text_feature_dim = 768
        
        # Projection layer to align text and visual features
        self.text_projection = nn.Sequential(
            nn.Linear(text_feature_dim, 256),
            nn.ReLU(),
            nn.Dropout(0.3)
        )
        
        self.visual_projection = nn.Sequential(
            nn.Linear(visual_feature_dim, 512),
            nn.ReLU(),
            nn.Dropout(0.3)
        )
        
        # Fusion Classifier (Fully connected layers)
        # Concatenated dimension: 512 (visual) + 256 (text) = 768
        self.classifier = nn.Sequential(
            nn.Linear(512 + 256, 256),
            nn.ReLU(),
            nn.Dropout(0.4),
            nn.Linear(256, num_classes)
        )
        
    def forward(self, pre_crop, post_crop, text_embedding):
        """
        pre_crop: Tensor of shape (batch, 3, H, W)
        post_crop: Tensor of shape (batch, 3, H, W)
        text_embedding: Tensor of shape (batch, 768) (e.g. from DistilBERT)
        """
        # Extract visual features
        feat_pre = self.image_encoder(pre_crop).squeeze(-1).squeeze(-1) # (batch, 512)
        feat_post = self.image_encoder(post_crop).squeeze(-1).squeeze(-1) # (batch, 512)
        
        # Concatenate pre and post image features
        feat_visual = torch.cat([feat_pre, feat_post], dim=1) # (batch, 1024)
        
        # Project features to shared latent space
        proj_visual = self.visual_projection(feat_visual) # (batch, 512)
        proj_text = self.text_projection(text_embedding) # (batch, 256)
        
        # Fusion
        fused = torch.cat([proj_visual, proj_text], dim=1) # (batch, 768)
        
        # Classify
        logits = self.classifier(fused)
        return logits
