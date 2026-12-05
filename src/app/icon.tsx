import { ImageResponse } from "next/og";

export const size = { width: 32, height: 32 };
export const contentType = "image/png";

export default function Icon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: 32,
          height: 32,
          background: "#5d7a62",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          borderRadius: 10,
        }}
      >
        <div
          style={{
            width: 14,
            height: 16,
            background: "#f7f3ea",
            borderRadius: 10,
            display: "flex",
          }}
        />
      </div>
    ),
    size,
  );
}
