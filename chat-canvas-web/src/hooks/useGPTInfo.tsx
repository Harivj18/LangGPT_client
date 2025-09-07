import { useState, useEffect, useCallback } from "react";

type GPTInfo = {
  mode?: string;
  tool?: string;
  [key: string]: any;
};

export function useGPTInfo() {
  const [gptInfo, setGptInfo] = useState<GPTInfo>(() => {
    // Load from localStorage on init
    const saved = localStorage.getItem("GPTInfo");
    try {
      return saved ? JSON.parse(saved) : {};
    } catch {
      return {};
    }
  });

  useEffect(() => {
    localStorage.setItem("GPTInfo", JSON.stringify(gptInfo));
  }, [gptInfo]);

  const setGPTInfo = useCallback(
    (key: string, value: any) => {
      setGptInfo((prev) => ({ ...prev, [key]: value }));
    },
    []
  );

  return { gptInfo, setGPTInfo };
}
