export interface UploadProgressEvent {
  loaded: number;
  total: number;
  percentage: number;
}

export interface UploadOptions {
  url: string;
  formData: FormData;
  onProgress?: (progress: UploadProgressEvent) => void;
  onSuccess?: (response: any) => void;
  onError?: (error: any) => void;
}

export const uploadFileWithProgress = ({
  url,
  formData,
  onProgress,
  onSuccess,
  onError,
}: UploadOptions) => {
  const xhr = new XMLHttpRequest();

  xhr.open("POST", url, true);
  xhr.withCredentials = true; // Essential for sessions/cookies

  const token = localStorage.getItem("accessToken");
  if (token) {
    xhr.setRequestHeader("Authorization", `Bearer ${token}`);
  }

  xhr.upload.onprogress = (event) => {
    if (event.lengthComputable && onProgress) {
      const percentage = Math.round((event.loaded / event.total) * 100);
      onProgress({
        loaded: event.loaded,
        total: event.total,
        percentage,
      });
    }
  };

  xhr.onload = () => {
    let response;
    try {
      response = JSON.parse(xhr.responseText);
    } catch (e) {
      response = xhr.responseText;
    }

    if (xhr.status >= 200 && xhr.status < 300) {
      if (onSuccess) onSuccess(response);
    } else {
      if (onError) onError(response || new Error(`Upload failed with status ${xhr.status}`));
    }
  };

  xhr.onerror = () => {
    if (onError) onError(new Error("Network error occurred during upload"));
  };

  xhr.send(formData);

  return xhr; // Allow cancellation if needed
};
