"use client";

import { useParams } from "next/navigation";
import PackageEditor from "../../include/package-editor";

export default function EditPackagePage() {
  const { id } = useParams<{ id: string }>();
  return <PackageEditor key={id} id={Number(id)} />;
}
