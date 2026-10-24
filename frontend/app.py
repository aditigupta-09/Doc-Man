import streamlit as st
import requests
import os
import json
import pandas as pd
from PIL import Image

st.set_page_config(
    page_title="Multimodal Disaster Damage Assessment",
    page_icon="🌍",
    layout="wide",
    initial_sidebar_state="expanded"
)

# API Endpoint Configuration
API_BASE_URL = "http://127.0.0.1:5000"

st.markdown("""
<style>
    .main-title {
        font-size: 2.5rem;
        font-weight: 700;
        color: #1E3A8A;
        margin-bottom: 0.5rem;
    }
    .subtitle {
        font-size: 1.1rem;
        color: #4B5563;
        margin-bottom: 2rem;
    }
    .metric-card {
        background-color: #F3F4F6;
        padding: 1.2rem;
        border-radius: 8px;
        box-shadow: 0 4px 6px -1px rgba(0,0,0,0.1);
        text-align: center;
    }
</style>
""", unsafe_allow_html=True)

st.markdown('<div class="main-title">🌍 Multimodal AI Disaster Damage Assessment</div>', unsafe_allow_html=True)
st.markdown('<div class="subtitle">Analyze building-level structural damage using pre- and post-disaster satellite imagery and contextual metadata.</div>', unsafe_allow_html=True)

# Sidebar layout
st.sidebar.header("Parameters & Input")
disaster_type = st.sidebar.selectbox(
    "Disaster Type",
    ["Flood", "Earthquake", "Wildfire", "Hurricane", "Cyclone", "Other"]
)

pre_file = st.sidebar.file_uploader("Upload Pre-Disaster Image", type=["png", "jpg", "jpeg"])
post_file = st.sidebar.file_uploader("Upload Post-Disaster Image", type=["png", "jpg", "jpeg"])

run_btn = st.sidebar.button("Run Damage Assessment", type="primary")

tabs = st.tabs(["New Assessment", "Assessment History"])

with tabs[0]:
    if run_btn:
        if not pre_file or not post_file:
            st.error("Please upload both pre- and post-disaster images to proceed.")
        else:
            with st.spinner("Running multimodal analysis (segmentation + damage classification)..."):
                try:
                    # Prepare payload
                    files = {
                        'pre_image': (pre_file.name, pre_file.getvalue(), pre_file.type),
                        'post_image': (post_file.name, post_file.getvalue(), post_file.type)
                    }
                    data = {
                        'disaster_type': disaster_type,
                        'assessed_by': 'streamlit_user@disaster.ai'
                    }
                    
                    response = requests.post(f"{API_BASE_URL}/assess", files=files, data=data)
                    
                    if response.status_code == 200:
                        res_json = response.json()
                        st.success("Analysis complete!")
                        
                        col1, col2, col3 = st.columns(3)
                        with col1:
                            st.subheader("Pre-Disaster Image")
                            st.image(res_json["pre_image_url"], use_container_width=True)
                        with col2:
                            st.subheader("Post-Disaster Image")
                            st.image(res_json["post_image_url"], use_container_width=True)
                        with col3:
                            st.subheader("Generated Damage Map")
                            st.image(res_json["damage_map_url"], use_container_width=True)
                            
                        # Summary Statistics
                        details = res_json["details"]
                        df_details = pd.DataFrame(details)
                        
                        st.subheader("Severity Assessment Summary")
                        
                        # Count per severity
                        severity_counts = df_details['damage_severity'].value_counts()
                        
                        col_m1, col_m2, col_m3, col_m4, col_m5 = st.columns(5)
                        col_m1.metric("Total Buildings", len(df_details))
                        col_m2.metric("No Damage", severity_counts.get("No Damage", 0))
                        col_m3.metric("Minor Damage", severity_counts.get("Minor Damage", 0))
                        col_m4.metric("Major Damage", severity_counts.get("Major Damage", 0))
                        col_m5.metric("Destroyed", severity_counts.get("Destroyed", 0))
                        
                        st.subheader("Detailed Building Assessments")
                        st.dataframe(df_details[['building_id', 'damage_severity', 'confidence', 'bbox']], use_container_width=True)
                        
                    else:
                        st.error(f"Error from server: {response.json().get('error', 'Unknown error')}")
                except Exception as e:
                    st.error(f"Failed to connect to backend API: {e}")
    else:
        st.info("Upload pre- and post-disaster satellite images in the sidebar and click **Run Damage Assessment** to begin.")

with tabs[1]:
    st.subheader("Historical Damage Assessment Logs")
    if st.button("Refresh History"):
        st.rerun()
        
    try:
        hist_resp = requests.get(f"{API_BASE_URL}/assessments")
        if hist_resp.status_code == 200:
            assessments = hist_resp.json().get("assessments", [])
            if not assessments:
                st.write("No historical assessments found.")
            for item in assessments:
                with st.expander(f"Assessment #{item['id']} - {item['disaster_type']} ({item['created_at']})"):
                    col_h1, col_h2, col_h3 = st.columns(3)
                    with col_h1:
                        st.image(f"{API_BASE_URL}/{item['pre_image_path']}", caption="Pre-Disaster", use_container_width=True)
                    with col_h2:
                        st.image(f"{API_BASE_URL}/{item['post_image_path']}", caption="Post-Disaster", use_container_width=True)
                    with col_h3:
                        st.image(f"{API_BASE_URL}/{item['damage_map_path']}", caption="Damage Map", use_container_width=True)
        else:
            st.error("Failed to load historical assessments.")
    except Exception as e:
        st.write("Unable to fetch logs. Please ensure the backend server is running.")
