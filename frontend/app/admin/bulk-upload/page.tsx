
"use client";

import { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import {
  CheckCircle2,
  ImagePlus,
  Loader2,
  Trash2,
  UploadCloud,
} from "lucide-react";

import { AdminGuard } from "@/components/admin/AdminGuard";
import { AdminLayout } from "@/components/admin/AdminLayout";
import { api, ApiRequestError } from "@/lib/api";
import { useToast } from "@/context/ToastContext";
import type { Product } from "@/types";

type UploadStatus = "ready" | "uploading" | "saving" | "success" | "failed";

type UploadItem = {
  id: string;
  file: File;
  productId: string;
  status: UploadStatus;
  previewUrl: string;
  error?: string;
  publicUrl?: string;
  key?: string;
};

const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp"];

function BulkUploadContent() {
  const { showToast } = useToast();

  const [products, setProducts] = useState<Product[]>([]);
  const [items, setItems] = useState<UploadItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isProcessing, setIsProcessing] = useState(false);

  useEffect(() => {
    async function loadProducts() {
      try {
        const response = await api.admin.listProducts();
        setProducts(response.items);
      } catch (error) {
        showToast(
          error instanceof ApiRequestError
            ? error.message
            : "Unable to load products.",
          "error"
        );
      } finally {
        setIsLoading(false);
      }
    }

    loadProducts();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const missingImageProducts = useMemo(
    () => products.filter((product) => !product.imageUrl),
    [products]
  );

  const assignedProductIds = items
    .filter((item) => item.productId)
    .map((item) => item.productId);

  const readyCount = items.filter(
    (item) => item.status === "ready" || item.status === "failed"
  ).length;

  function handleFileSelection(
    event: React.ChangeEvent<HTMLInputElement>
  ) {
    const selectedFiles = Array.from(event.target.files ?? []);
    const newItems: UploadItem[] = [];

    const existingFileKeys = new Set(
      items.map((item) => `${item.file.name}-${item.file.size}`)
    );

    let invalidCount = 0;
    let duplicateCount = 0;

    selectedFiles.forEach((file) => {
      if (!ALLOWED_TYPES.includes(file.type)) {
        invalidCount++;
        return;
      }

      const fileKey = `${file.name}-${file.size}`;

      if (existingFileKeys.has(fileKey)) {
        duplicateCount++;
        return;
      }

      existingFileKeys.add(fileKey);

      newItems.push({
        id: crypto.randomUUID(),
        file,
        productId: "",
        status: "ready",
        previewUrl: URL.createObjectURL(file),
      });
    });

    if (newItems.length > 0) {
      setItems((current) => [...current, ...newItems]);
    }

    if (invalidCount > 0) {
      showToast(
        `${invalidCount} unsupported file(s) skipped. Use JPG, PNG or WebP.`,
        "error"
      );
    }

    if (duplicateCount > 0) {
      showToast(`${duplicateCount} duplicate file(s) skipped.`, "error");
    }

    event.target.value = "";
  }

  function updateProductAssignment(itemId: string, productId: string) {
    setItems((current) =>
      current.map((item) =>
        item.id === itemId
          ? { ...item, productId, status: "ready", error: undefined }
          : item
      )
    );
  }

  function removeItem(itemId: string) {
    const item = items.find((entry) => entry.id === itemId);

    if (item) {
      URL.revokeObjectURL(item.previewUrl);
    }

    setItems((current) =>
      current.filter((entry) => entry.id !== itemId)
    );
  }

  async function uploadOne(item: UploadItem) {
    let publicUrl = item.publicUrl;
    let key = item.key;

    try {
      if (!publicUrl || !key) {
        setItems((current) =>
          current.map((entry) =>
            entry.id === item.id
              ? { ...entry, status: "uploading", error: undefined }
              : entry
          )
        );

        const uploadData = await api.admin.getUploadUrl(item.file.type);

        const uploadResponse = await fetch(uploadData.uploadUrl, {
          method: "PUT",
          headers: {
            "Content-Type": item.file.type,
          },
          body: item.file,
        });

        if (!uploadResponse.ok) {
          throw new Error("Image upload to storage failed.");
        }

        publicUrl = uploadData.publicUrl;
        key = uploadData.key;
      }

      setItems((current) =>
        current.map((entry) =>
          entry.id === item.id
            ? {
                ...entry,
                status: "saving",
                publicUrl,
                key,
                error: undefined,
              }
            : entry
        )
      );

      await api.admin.updateProduct(item.productId, {
        imageUrl: publicUrl,
        imageKey: key,
      });

      setItems((current) =>
        current.map((entry) =>
          entry.id === item.id
            ? {
                ...entry,
                status: "success",
                publicUrl,
                key,
                error: undefined,
              }
            : entry
        )
      );

      return { success: true, publicUrl, key };
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Upload failed.";

      setItems((current) =>
        current.map((entry) =>
          entry.id === item.id
            ? {
                ...entry,
                status: "failed",
                publicUrl,
                key,
                error: message,
              }
            : entry
        )
      );

      return { success: false, publicUrl, key };
    }
  }

  async function handleStartUpload() {
    const pendingItems = items.filter(
      (item) =>
        item.productId &&
        item.status !== "success" &&
        item.status !== "uploading" &&
        item.status !== "saving"
    );

    if (pendingItems.length === 0) {
      showToast("There are no pending uploads.", "error");
      return;
    }

    const unassignedCount = items.filter(
      (item) => !item.productId
    ).length;

    if (unassignedCount > 0) {
      showToast(
        "Please assign a product to every selected image.",
        "error"
      );
      return;
    }

    const confirmed = window.confirm(
      `You are about to upload ${pendingItems.length} image(s) and save their image references to the product catalogue. Continue?`
    );

    if (!confirmed) return;

    setIsProcessing(true);

    let successCount = 0;
    let failureCount = 0;

    for (const item of pendingItems) {
      const result = await uploadOne(item);

      if (result.success) {
        successCount++;

        setProducts((current) =>
          current.map((product) =>
            product.productId === item.productId
              ? {
                  ...product,
                  imageUrl: result.publicUrl,
                  imageKey: result.key,
                }
              : product
          )
        );
      } else {
        failureCount++;
      }
    }

    setIsProcessing(false);

    if (failureCount === 0) {
      showToast(
        `${successCount} product image(s) saved successfully.`,
        "success"
      );
    } else {
      showToast(
        `${successCount} succeeded and ${failureCount} failed. You can retry failed items.`,
        "error"
      );
    }
  }

  const allAssigned =
    items.length > 0 &&
    items.every((item) => Boolean(item.productId));

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-green-950">
          Bulk Image Upload
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Upload product images and connect each image to the correct product.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <p className="text-sm text-slate-500">Total products</p>
          <p className="mt-2 text-2xl font-bold text-green-950">
            {products.length}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <p className="text-sm text-slate-500">
            Products without images
          </p>
          <p className="mt-2 text-2xl font-bold text-amber-600">
            {missingImageProducts.length}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <p className="text-sm text-slate-500">Selected images</p>
          <p className="mt-2 text-2xl font-bold text-green-700">
            {items.length}
          </p>
        </div>
      </div>

      <div className="rounded-2xl border-2 border-dashed border-green-200 bg-green-50/50 p-6 text-center sm:p-10">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-green-100 text-green-700">
          <UploadCloud size={28} />
        </div>

        <h2 className="mt-4 text-lg font-bold text-green-950">
          Select product images
        </h2>

        <p className="mt-2 text-sm text-slate-500">
          Choose multiple JPG, PNG or WebP images from your computer.
        </p>

        <label className="mt-5 inline-flex cursor-pointer items-center gap-2 rounded-xl bg-green-800 px-5 py-3 text-sm font-semibold text-white transition hover:bg-green-900">
          <ImagePlus size={18} />
          Choose images
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp"
            multiple
            onChange={handleFileSelection}
            disabled={isProcessing}
            className="hidden"
          />
        </label>
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center gap-2 rounded-2xl bg-white p-10 text-sm text-slate-500">
          <Loader2 size={18} className="animate-spin" />
          Loading products...
        </div>
      ) : (
        <>
          {items.length > 0 && (
            <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 p-5">
                <div>
                  <h2 className="font-bold text-green-950">
                    Match images with products
                  </h2>
                  <p className="mt-1 text-xs text-slate-500">
                    Each product can only be assigned once. Existing product
                    images are protected.
                  </p>
                </div>

                <span className="rounded-full bg-green-50 px-3 py-1 text-xs font-semibold text-green-800">
                  {items.filter((item) => item.status === "success").length} /{" "}
                  {items.length} completed
                </span>
              </div>

              <div className="divide-y divide-slate-100">
                {items.map((item) => {
                  const availableProducts = missingImageProducts.filter(
                    (product) =>
                      !assignedProductIds.includes(product.productId) ||
                      product.productId === item.productId
                  );

                  const selectedProduct = products.find(
                    (product) => product.productId === item.productId
                  );

                  return (
                    <div
                      key={item.id}
                      className="grid gap-4 p-4 sm:grid-cols-[100px_1fr_auto] sm:items-center sm:p-5"
                    >
                      <div className="flex h-24 w-24 items-center justify-center overflow-hidden rounded-xl bg-slate-100">
                        <Image
                          src={item.previewUrl}
                          alt={item.file.name}
                          width={96}
                          height={96}
                          unoptimized
                          className="h-full w-full object-contain"
                        />
                      </div>

                      <div className="min-w-0 space-y-3">
                        <div>
                          <p className="truncate text-sm font-semibold text-slate-800">
                            {item.file.name}
                          </p>
                          <p className="text-xs text-slate-400">
                            {(item.file.size / 1024).toFixed(1)} KB
                          </p>
                        </div>

                        <select
                          value={item.productId}
                          disabled={
                            isProcessing || item.status === "success"
                          }
                          onChange={(event) =>
                            updateProductAssignment(
                              item.id,
                              event.target.value
                            )
                          }
                          className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-700 outline-none focus:border-green-600 focus:ring-2 focus:ring-green-100"
                        >
                          <option value="">Select matching product</option>

                          {availableProducts.map((product) => (
                            <option
                              key={product.productId}
                              value={product.productId}
                            >
                              {product.productName} — {product.unit}
                              {product.brand ? ` (${product.brand})` : ""}
                            </option>
                          ))}
                        </select>

                        {selectedProduct && (
                          <p className="text-xs text-green-700">
                            Selected: {selectedProduct.productName}
                          </p>
                        )}

                        {item.error && (
                          <p className="text-xs text-red-600">
                            {item.error}
                          </p>
                        )}

                        <div className="flex items-center gap-2 text-xs font-semibold">
                          {item.status === "ready" && (
                            <span className="text-amber-600">Ready</span>
                          )}

                          {item.status === "uploading" && (
                            <span className="flex items-center gap-1 text-blue-600">
                              <Loader2
                                size={13}
                                className="animate-spin"
                              />
                              Uploading to storage...
                            </span>
                          )}

                          {item.status === "saving" && (
                            <span className="flex items-center gap-1 text-blue-600">
                              <Loader2
                                size={13}
                                className="animate-spin"
                              />
                              Saving product reference...
                            </span>
                          )}

                          {item.status === "success" && (
                            <span className="flex items-center gap-1 text-green-700">
                              <CheckCircle2 size={14} />
                              Completed
                            </span>
                          )}

                          {item.status === "failed" && (
                            <span className="text-red-600">
                              Failed — retry available
                            </span>
                          )}
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => removeItem(item.id)}
                        disabled={
                          isProcessing ||
                          item.status === "success" ||
                          item.status === "uploading" ||
                          item.status === "saving"
                        }
                        title="Remove image"
                        className="rounded-lg p-2 text-slate-400 transition hover:bg-red-50 hover:text-red-600 disabled:cursor-not-allowed disabled:opacity-40"
                      >
                        <Trash2 size={18} />
                      </button>
                    </div>
                  );
                })}
              </div>

              <div className="flex flex-col gap-3 border-t border-slate-100 bg-slate-50 p-5 sm:flex-row sm:items-center sm:justify-between">
                <div className="text-xs text-slate-500">
                  {readyCount} pending image(s). Uploads run one at a time.
                </div>

                <button
                  type="button"
                  onClick={handleStartUpload}
                  disabled={
                    isProcessing ||
                    !allAssigned ||
                    items.every((item) => item.status === "success")
                  }
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-green-800 px-5 py-3 text-sm font-semibold text-white transition hover:bg-green-900 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {isProcessing ? (
                    <>
                      <Loader2 size={17} className="animate-spin" />
                      Processing images...
                    </>
                  ) : (
                    <>
                      <UploadCloud size={17} />
                      Confirm and upload
                    </>
                  )}
                </button>
              </div>
            </div>
          )}

          {items.length === 0 && (
            <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center">
              <ImagePlus
                size={30}
                className="mx-auto text-slate-300"
              />
              <p className="mt-3 text-sm font-semibold text-slate-700">
                No images selected yet
              </p>
              <p className="mt-1 text-xs text-slate-400">
                Select a few product images to get started.
              </p>
            </div>
          )}
        </>
      )}
    </div>
  );
}

export default function AdminBulkUploadPage() {
  return (
    <AdminGuard>
      <AdminLayout>
        <BulkUploadContent />
      </AdminLayout>
    </AdminGuard>
  );
}
