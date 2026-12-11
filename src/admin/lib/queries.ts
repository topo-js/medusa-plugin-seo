import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { sdk } from "./sdk";
import type { SeoInput, SeoResources, SeoResponse } from "./types";

// Every SEO query key starts with this, so one invalidation refreshes them all.
const SEO = "topojs-seo";

const seoPath = (resources: SeoResources, id: string) =>
  `/admin/${resources}/${id}/seo`;

export const useSeo = (resources: SeoResources, id: string) =>
  useQuery({
    queryKey: [SEO, resources, id],
    queryFn: () => sdk.client.fetch<SeoResponse>(seoPath(resources, id)),
  });

const useInvalidateSeo = () => {
  const client = useQueryClient();

  return () => client.invalidateQueries({ queryKey: [SEO] });
};

export const useUpsertSeo = (resources: SeoResources, id: string) => {
  const invalidate = useInvalidateSeo();

  return useMutation({
    mutationFn: (body: SeoInput) =>
      sdk.client.fetch<SeoResponse>(seoPath(resources, id), {
        method: "POST",
        body,
      }),
    onSuccess: invalidate,
  });
};

export const useDeleteSeo = (resources: SeoResources, id: string) => {
  const invalidate = useInvalidateSeo();

  return useMutation({
    mutationFn: () =>
      sdk.client.fetch(seoPath(resources, id), { method: "DELETE" }),
    onSuccess: invalidate,
  });
};

export const uploadFile = async (file: File) => {
  const { files } = await sdk.admin.upload.create({ files: [file] });

  return files[0].url;
};
