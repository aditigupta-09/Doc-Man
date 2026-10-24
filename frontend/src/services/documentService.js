import API_URL, { request } from "./api";

export const documentService = {
  getFiles: async () => {
    return await request("/files");
  },

  uploadFile: async (file, userEmail) => {
    const formData = new FormData();
    formData.append("file", file);
    formData.append("user", userEmail);

    return await request("/upload", {
      method: "POST",
      body: formData,
    });
  },

  deleteFile: async (filePath) => {
    return await request(`/delete/${encodeURIComponent(filePath)}`, {
      method: "DELETE",
    });
  },

  searchFiles: async (query) => {
    return await request(`/search?q=${encodeURIComponent(query)}`);
  },

  downloadFile: (filePath) => {
    const link = document.createElement("a");
    link.href = `${API_URL}/download/${encodeURIComponent(filePath)}`;
    link.setAttribute("download", filePath.split("/").pop());
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }
};

export default documentService;
