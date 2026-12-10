'use client';

import { useState, useMemo, useEffect, useCallback } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { useNotify } from '@/components/ui';
import { customInstance } from '@/libs/axios/axios-instance';
import { parseApiError } from '@/libs/utils/api-error.util';
import {
  extractNullableString,
  extractYear,
  normalizeAnimeType,
  normalizeSeason,
  normalizeStatus,
  resolveMediaUrl,
  toApiAnimeStatus,
  toApiSearchType,
  toApiSeason,
} from '@/libs/utils/anime-mapper.util';
import {
  getAnimeControllerAnimeListQueryKey,
  useAnimeControllerAnimeList,
  useAnimeControllerCreate,
  useAnimeControllerDelete,
  useAnimeControllerUpdate,
} from '@/generated/anime/anime/anime';
import {
  getEpisodeControllerGetEpisodeListQueryKey,
  useEpisodeControllerCreate,
  useEpisodeControllerDelete,
  useEpisodeControllerGetEpisodeList,
  useEpisodeControllerUpdate,
} from '@/generated/anime/episode/episode';
import {
  getCategoryControllerGetCategoriesQueryKey,
  useCategoryControllerCreate,
  useCategoryControllerDelete,
  useCategoryControllerGetCategories,
  useCategoryControllerUpdate,
} from '@/generated/anime/category/category';
import {
  franchiseControllerGetFranchise,
  useFranchiseControllerCreate,
  useFranchiseControllerDelete,
  useFranchiseControllerGetFranchises,
  useFranchiseControllerUpdate,
} from '@/generated/anime/franchise/franchise';
import { useRoleControllerRoleList } from '@/generated/auth/role/role';
import { usePermissionControllerGetPermissionList } from '@/generated/auth/permission/permission';
import { useAccountControllerUpdateRoleAccount } from '@/generated/auth/account/account';
import { useS3ControllerUploadUrl } from '@/generated/media/files/files';
import type {
  CreateAnimeDtoDescription,
  CreateAnimeDtoFranchiseDescription,
  CreateAnimeDtoFranchiseName,
  CreateCategoryDtoDescription,
  CreateFranchiseDtoDescription,
  UpdateAnimeDtoDescription,
  UpdateAnimeDtoFranchiseDescription,
  UpdateAnimeDtoFranchiseName,
  UpdateCategoryDtoDescription,
  UpdateFranchiseDtoDescription,
} from '@/generated/anime/model';
import {
  AdminAnimeItem,
  AdminCategoryItem,
  AdminEpisodeItem,
  AdminFranchiseItem,
  AdminPermissionItem,
  AdminRoleItem,
  AdminStats,
  AdminTabType,
  GatewayHealthInfo,
} from '../types/admin.types';

export function useAdminDashboard() {
  const notify = useNotify();
  const queryClient = useQueryClient();

  const [activeTab, setActiveTab] = useState<AdminTabType>('overview');

  // Search & filter states
  const [animeSearch, setAnimeSearch] = useState('');
  const [animeFormatFilter, setAnimeFormatFilter] = useState<string>('ALL');
  const [selectedEpisodeAnimeId, setSelectedEpisodeAnimeId] = useState<string>('');
  const [episodeSearch, setEpisodeSearch] = useState('');

  // Modals state
  const [isAnimeModalOpen, setIsAnimeModalOpen] = useState(false);
  const [editingAnime, setEditingAnime] = useState<AdminAnimeItem | null>(null);

  const [isEpisodeModalOpen, setIsEpisodeModalOpen] = useState(false);
  const [editingEpisode, setEditingEpisode] = useState<AdminEpisodeItem | null>(null);

  // Franchises state (loaded from GET /api/v1/franchise + lookup by ID)
  const [franchises, setFranchises] = useState<AdminFranchiseItem[]>([]);
  const [isSearchingFranchise, setIsSearchingFranchise] = useState(false);

  const { data: franchisesRes } = useFranchiseControllerGetFranchises(
    { page: 1, limit: 50 },
    { query: { retry: false } }
  );

  useEffect(() => {
    const apiItems = franchisesRes?.data?.items;
    if (!Array.isArray(apiItems)) return;
    setFranchises((prev) => {
      const descMap = new Map(prev.map((p) => [p.id, p.description]));
      return apiItems.map((f) => ({
        id: f.id,
        name: f.name,
        description: descMap.get(f.id),
        animeIds: f.anime ?? [],
      }));
    });
  }, [franchisesRes]);

  // Gateway health state
  const [gatewayHealth, setGatewayHealth] = useState<GatewayHealthInfo | null>(null);
  const [isCheckingHealth, setIsCheckingHealth] = useState(false);

  // Upload state
  const [isUploadingMedia, setIsUploadingMedia] = useState(false);

  // 1. Queries
  const {
    data: animesRes,
    isLoading: isLoadingAnimes,
  } = useAnimeControllerAnimeList({
    page: 1,
    limit: 100,
    sort: 'latest',
    includeUnpublished: true,
  } as any);

  const {
    data: categoriesRes,
    isLoading: isLoadingCategories,
  } = useCategoryControllerGetCategories();

  const {
    data: rolesRes,
    isLoading: isLoadingRoles,
    error: rolesError,
  } = useRoleControllerRoleList({
    query: { retry: false },
  });

  const {
    data: permissionsRes,
    isLoading: isLoadingPermissions,
    error: permissionsError,
  } = usePermissionControllerGetPermissionList({
    query: { retry: false },
  });

  const animes = useMemo<AdminAnimeItem[]>(() => {
    const categoryTitleMap = new Map<string, string>(
      (categoriesRes?.data ?? []).map((c) => [c.id, c.title])
    );
    return (animesRes?.data?.items ?? []).map((a) => ({
      id: a.id,
      title: a.title,
      description: extractNullableString(a.description) || '',
      posterUrl: resolveMediaUrl(a.poster, 'poster', '/Marin_Kitagawa.jpg'),
      bannerUrl: resolveMediaUrl(a.banner ?? a.poster, 'banner', '/banner.jpg'),
      type: normalizeAnimeType(a.type),
      season: normalizeSeason(a.season),
      year: extractYear(a.releaseDate, null),
      releaseDate: a.releaseDate ?? null,
      status: normalizeStatus(a.status),
      isPublished: a.isPublished ?? true,
      totalEpisodes: a.totalEpisodes ?? null,
      rating: Number((a.rating ?? 0).toFixed(1)),
      views: a.views ?? 0,
      categories: (Array.isArray(a.categories) ? a.categories : []).map(
        (c) => categoryTitleMap.get(c) ?? c
      ),
      studios: Array.isArray(a.studio) ? a.studio : [],
      authors: Array.isArray(a.author) ? a.author : [],
    }));
  }, [animesRes, categoriesRes]);

  useEffect(() => {
    if (!selectedEpisodeAnimeId && animes.length > 0) {
      setSelectedEpisodeAnimeId(animes[0].id);
    }
  }, [animes, selectedEpisodeAnimeId]);

  const {
    data: episodesRes,
    isLoading: isLoadingEpisodes,
  } = useEpisodeControllerGetEpisodeList(
    { animeId: selectedEpisodeAnimeId, page: 1, limit: 100 },
    { query: { enabled: Boolean(selectedEpisodeAnimeId) } }
  );

  const selectedAnimeTitle = useMemo(
    () => animes.find((a) => a.id === selectedEpisodeAnimeId)?.title || '',
    [animes, selectedEpisodeAnimeId]
  );

  const episodes = useMemo<AdminEpisodeItem[]>(() => {
    return (episodesRes?.data?.items ?? [])
      .map((ep) => {
        const statusUpper = (ep.status || 'READY').toUpperCase();
        const normalizedStatus: AdminEpisodeItem['status'] =
          statusUpper === 'PROCESSING'
            ? 'PROCESSING'
            : statusUpper === 'FAILED'
              ? 'FAILED'
              : statusUpper === 'DRAFT' || statusUpper === 'PENDING'
                ? 'PENDING'
                : 'READY';
        const duration =
          typeof ep.duration === 'number'
            ? ep.duration
            : Number(extractNullableString(ep.duration) || 0);
        return {
          id: ep.id,
          animeId: selectedEpisodeAnimeId,
          animeTitle: selectedAnimeTitle,
          episodeNumber: ep.episodeNumber,
          title: extractNullableString(ep.title) || `Tập ${ep.episodeNumber}`,
          duration: Number.isFinite(duration) ? duration : 0,
          videoMediaId: extractNullableString(ep.videoMediaId) || '',
          thumbnailUrl: resolveMediaUrl(ep.thumbnail, 'thumbnail', '/banner.jpg'),
          status: normalizedStatus,
        };
      })
      .sort((a, b) => a.episodeNumber - b.episodeNumber);
  }, [episodesRes, selectedEpisodeAnimeId, selectedAnimeTitle]);

  const categories = useMemo<AdminCategoryItem[]>(() => {
    return (categoriesRes?.data ?? []).map((c) => ({
      id: c.id,
      title: c.title,
      description: extractNullableString(c.description) || '',
    }));
  }, [categoriesRes]);

  const roles = useMemo<AdminRoleItem[]>(() => {
    const raw = (rolesRes as any)?.data ?? rolesRes;
    if (!Array.isArray(raw)) return [];
    return raw.map((r: any) => ({
      id: String(r.id),
      name: String(r.name),
      permissions: Array.isArray(r.permissions) ? r.permissions.map(String) : [],
    }));
  }, [rolesRes]);

  const permissions = useMemo<AdminPermissionItem[]>(() => {
    const raw = (permissionsRes as any)?.data ?? permissionsRes;
    if (!Array.isArray(raw)) return [];
    return raw.map((p: any) => ({
      id: String(p.id),
      action: String(p.action),
      resource: String(p.resource),
    }));
  }, [permissionsRes]);

  // Filtered views
  const filteredAnimes = useMemo(() => {
    return animes.filter((a) => {
      const q = animeSearch.toLowerCase();
      const matchSearch =
        a.title.toLowerCase().includes(q) ||
        a.studios.some((s) => s.toLowerCase().includes(q)) ||
        a.categories.some((c) => c.toLowerCase().includes(q));
      const matchFormat =
        animeFormatFilter === 'ALL' || a.type === animeFormatFilter;
      return matchSearch && matchFormat;
    });
  }, [animes, animeSearch, animeFormatFilter]);

  const filteredEpisodes = useMemo(() => {
    const q = episodeSearch.toLowerCase();
    return episodes.filter(
      (ep) =>
        ep.title.toLowerCase().includes(q) ||
        ep.videoMediaId.toLowerCase().includes(q) ||
        `tập ${ep.episodeNumber}`.includes(q)
    );
  }, [episodes, episodeSearch]);

  const stats = useMemo<AdminStats>(() => {
    const totalViews = animes.reduce((sum, a) => sum + (a.views || 0), 0);
    return {
      totalAnimes: animesRes?.data?.pagination?.total ?? animes.length,
      totalEpisodes: episodesRes?.data?.pagination?.total ?? episodes.length,
      totalCategories: categories.length,
      totalRoles: roles.length,
      totalViews,
    };
  }, [animes, animesRes, episodes, episodesRes, categories, roles]);

  // 2. S3 Presigned POST Upload Helper
  const { mutateAsync: createUploadUrlMutate } = useS3ControllerUploadUrl();

  const handleUploadMediaFile = useCallback(
    async (
      file: File,
      mediaType: 'IMAGE' | 'VIDEO',
      purpose: 'POSTER' | 'BANNER' | 'EPISODE_VIDEO' | 'THUMBNAIL',
      ownerId: string
    ): Promise<boolean> => {
      if (!ownerId) {
        notify.warning('Thiếu Owner UUID để upload lên S3.');
        return false;
      }
      setIsUploadingMedia(true);
      try {
        const res = await createUploadUrlMutate({
          data: {
            mediaType,
            purpose,
            mimeType: file.type || (mediaType === 'VIDEO' ? 'video/mp4' : 'image/jpeg'),
            ownerId,
          },
        });

        const payload = ((res as any)?.data ?? res) as {
          uploadUrl?: string;
          fields?: Record<string, string>;
          objectKey?: string;
        };

        if (!payload?.uploadUrl) {
          throw new Error('Không nhận được Presigned URL từ media-service.');
        }

        const formData = new FormData();
        Object.entries(payload.fields || {}).forEach(([k, v]) => {
          formData.append(k, String(v));
        });
        formData.append('file', file);

        try {
          const uploadRes = await fetch(payload.uploadUrl, {
            method: 'POST',
            body: formData,
          });

          if (!uploadRes.ok) {
            throw new Error(`Upload S3 thất bại (HTTP ${uploadRes.status}).`);
          }
        } catch (fetchErr) {
          const isCorsOpaqueError =
            fetchErr instanceof TypeError &&
            /failed to fetch|networkerror/i.test(fetchErr.message);

          if (!isCorsOpaqueError) {
            throw fetchErr;
          }

          notify.info(
            `Đã gửi ${purpose} lên S3 (trình duyệt bị chặn đọc phản hồi do S3 CORS). Hệ thống đang xử lý ảnh...`
          );
          setTimeout(() => {
            queryClient.invalidateQueries({
              queryKey: getAnimeControllerAnimeListQueryKey(),
            });
            queryClient.invalidateQueries({
              queryKey: getEpisodeControllerGetEpisodeListQueryKey(),
            });
          }, 2500);
          return true;
        }

        notify.success(
          `Đã upload ${purpose} lên S3 (${payload.objectKey || 'thành công'})! Hệ thống sẽ tự động xử lý và cập nhật.`
        );
        setTimeout(() => {
          queryClient.invalidateQueries({
            queryKey: getAnimeControllerAnimeListQueryKey(),
          });
          queryClient.invalidateQueries({
            queryKey: getEpisodeControllerGetEpisodeListQueryKey(),
          });
        }, 2500);
        return true;
      } catch (err) {
        notify.error(parseApiError(err, `Upload ${purpose} thất bại.`));
        return false;
      } finally {
        setIsUploadingMedia(false);
      }
    },
    [createUploadUrlMutate, notify]
  );

  // 3. Anime CRUD Mutations
  const { mutateAsync: createAnimeMutate, isPending: isCreatingAnime } =
    useAnimeControllerCreate({
      mutation: {
        onSuccess: () => {
          queryClient.invalidateQueries({
            queryKey: getAnimeControllerAnimeListQueryKey(),
          });
        },
      },
    });

  const { mutateAsync: updateAnimeMutate, isPending: isUpdatingAnime } =
    useAnimeControllerUpdate({
      mutation: {
        onSuccess: () => {
          queryClient.invalidateQueries({
            queryKey: getAnimeControllerAnimeListQueryKey(),
          });
        },
      },
    });

  const { mutate: deleteAnimeMutate } = useAnimeControllerDelete({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({
          queryKey: getAnimeControllerAnimeListQueryKey(),
        });
        notify.info('Đã xóa bộ anime khỏi hệ thống.');
      },
      onError: (err) => {
        notify.error(parseApiError(err, 'Không thể xóa anime.'));
      },
    },
  });

  const handleOpenAddAnime = () => {
    setEditingAnime(null);
    setIsAnimeModalOpen(true);
  };

  const handleOpenEditAnime = (anime: AdminAnimeItem) => {
    setEditingAnime(anime);
    setIsAnimeModalOpen(true);
  };

  const handleSaveAnime = async (data: Partial<AdminAnimeItem>) => {
    const apiType = toApiSearchType(data.type || 'TV') || 'TV_SHOW';
    const apiSeason = toApiSeason(data.season || 'SPRING') || 'Spring';
    const apiStatus = toApiAnimeStatus(data.status || 'ONGOING') || 'CURRENT_SHOWING';
    const seasonMonthMap: Record<string, string> = {
      Winter: '01',
      Spring: '04',
      Summer: '07',
      Fall: '10',
    };
    const seasonMonth = seasonMonthMap[apiSeason] || '04';
    const releaseDate =
      data.releaseDate ||
      (data.year ? new Date(`${data.year}-${seasonMonth}-15T00:00:00.000Z`).toISOString() : null);

    try {
      if (editingAnime) {
        await updateAnimeMutate({
          id: editingAnime.id,
          data: {
            title: data.title,
            author: data.authors?.length ? data.authors : ['Unknown'],
            studio: data.studios?.length ? data.studios : ['Unknown'],
            season: apiSeason,
            type: apiType,
            status: apiStatus,
            categories: data.categories ?? [],
            releaseDate,
            isPublished: data.isPublished ?? true,
            description: (data.description?.trim() || null) as unknown as UpdateAnimeDtoDescription,
            franchiseName: (data.franchiseName?.trim() || null) as unknown as UpdateAnimeDtoFranchiseName,
            franchiseDescription: (data.franchiseDescription?.trim() || null) as unknown as UpdateAnimeDtoFranchiseDescription,
            totalEpisodes: data.totalEpisodes || null,
          },
        });
        notify.success(`Đã cập nhật anime "${data.title || editingAnime.title}" thành công!`);
      } else {
        await createAnimeMutate({
          data: {
            title: data.title || 'Anime mới',
            author: data.authors?.length ? data.authors : ['Unknown'],
            studio: data.studios?.length ? data.studios : ['Unknown'],
            season: apiSeason,
            type: apiType,
            status: apiStatus,
            views: Number(data.views ?? 0),
            rating: Number(data.rating ?? 0),
            categories: data.categories ?? [],
            releaseDate,
            isPublished: data.isPublished ?? true,
            description: (data.description?.trim() || null) as unknown as CreateAnimeDtoDescription,
            franchiseName: (data.franchiseName?.trim() || null) as unknown as CreateAnimeDtoFranchiseName,
            franchiseDescription: (data.franchiseDescription?.trim() || null) as unknown as CreateAnimeDtoFranchiseDescription,
            totalEpisodes: data.totalEpisodes || null,
          },
        });
        notify.success(`Đã thêm mới bộ anime "${data.title}" thành công!`);
      }
      setIsAnimeModalOpen(false);
    } catch (err) {
      notify.error(parseApiError(err, 'Không thể lưu thông tin anime.'));
    }
  };

  const handleDeleteAnime = (id: string, title: string) => {
    deleteAnimeMutate({ id });
    if (selectedEpisodeAnimeId === id) {
      setSelectedEpisodeAnimeId('');
    }
    notify.info(`Đang xóa anime "${title}"...`);
  };

  // 4. Episode CRUD Mutations
  const { mutateAsync: createEpisodeMutate, isPending: isCreatingEpisode } =
    useEpisodeControllerCreate({
      mutation: {
        onSuccess: (_, variables) => {
          queryClient.invalidateQueries({
            queryKey: getEpisodeControllerGetEpisodeListQueryKey({
              animeId: variables.data.animeId,
              page: 1,
              limit: 100,
            }),
          });
          queryClient.invalidateQueries({
            queryKey: ['/api/v1/episode'],
          });
        },
      },
    });

  const { mutateAsync: updateEpisodeMutate, isPending: isUpdatingEpisode } =
    useEpisodeControllerUpdate({
      mutation: {
        onSuccess: () => {
          queryClient.invalidateQueries({
            queryKey: ['/api/v1/episode'],
          });
        },
      },
    });

  const { mutate: deleteEpisodeMutate } = useEpisodeControllerDelete({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({
          queryKey: ['/api/v1/episode'],
        });
        notify.info('Đã xóa tập phim thành công.');
      },
      onError: (err) => {
        notify.error(parseApiError(err, 'Không thể xóa tập phim.'));
      },
    },
  });

  const handleOpenAddEpisode = () => {
    setEditingEpisode(null);
    setIsEpisodeModalOpen(true);
  };

  const handleOpenEditEpisode = (ep: AdminEpisodeItem) => {
    setEditingEpisode(ep);
    setIsEpisodeModalOpen(true);
  };

  const handleSaveEpisode = async (data: {
    animeId: string;
    title: string;
    videoFile?: File | null;
    thumbnailFile?: File | null;
  }) => {
    try {
      let targetEpisodeId = editingEpisode?.id;

      if (editingEpisode) {
        await updateEpisodeMutate({
          id: editingEpisode.id,
          data: { title: data.title },
        });
        notify.success(`Đã cập nhật tập phim "${data.title}"!`);
      } else {
        const res = await createEpisodeMutate({
          data: {
            animeId: data.animeId,
            title: data.title,
          },
        });
        targetEpisodeId = res?.data?.id;
        setSelectedEpisodeAnimeId(data.animeId);
        notify.success(`Đã tạo tập phim "${data.title}"!`);
      }

      if (targetEpisodeId && data.videoFile) {
        await handleUploadMediaFile(
          data.videoFile,
          'VIDEO',
          'EPISODE_VIDEO',
          targetEpisodeId
        );
      }

      if (targetEpisodeId && data.thumbnailFile) {
        await handleUploadMediaFile(
          data.thumbnailFile,
          'IMAGE',
          'THUMBNAIL',
          targetEpisodeId
        );
      }

      setIsEpisodeModalOpen(false);
    } catch (err) {
      notify.error(parseApiError(err, 'Không thể lưu tập phim.'));
    }
  };

  const handleDeleteEpisode = (id: string, epNum: number) => {
    deleteEpisodeMutate({ id });
    notify.info(`Đang xóa Tập ${epNum}...`);
  };

  // 5. Category CRUD Mutations
  const { mutateAsync: createCategoryMutate } = useCategoryControllerCreate({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({
          queryKey: getCategoryControllerGetCategoriesQueryKey(),
        });
      },
    },
  });

  const { mutateAsync: updateCategoryMutate } = useCategoryControllerUpdate({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({
          queryKey: getCategoryControllerGetCategoriesQueryKey(),
        });
      },
    },
  });

  const { mutate: deleteCategoryMutate } = useCategoryControllerDelete({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({
          queryKey: getCategoryControllerGetCategoriesQueryKey(),
        });
        notify.info('Đã xóa thể loại.');
      },
      onError: (err) => notify.error(parseApiError(err, 'Không thể xóa thể loại.')),
    },
  });

  const handleCreateCategory = async (title: string, description: string) => {
    try {
      await createCategoryMutate({
        data: {
          title: title.trim(),
          description: (description.trim() || null) as unknown as CreateCategoryDtoDescription,
        },
      });
      notify.success(`Đã tạo thể loại "${title}"!`);
      return true;
    } catch (err) {
      notify.error(parseApiError(err, 'Không thể tạo thể loại.'));
      return false;
    }
  };

  const handleUpdateCategory = async (id: string, title: string, description: string) => {
    try {
      await updateCategoryMutate({
        id,
        data: {
          title: title.trim(),
          description: (description.trim() || null) as unknown as UpdateCategoryDtoDescription,
        },
      });
      notify.success(`Đã cập nhật thể loại "${title}"!`);
      return true;
    } catch (err) {
      notify.error(parseApiError(err, 'Không thể cập nhật thể loại.'));
      return false;
    }
  };

  const handleDeleteCategory = (id: string) => {
    deleteCategoryMutate({ id });
  };

  // 6. Franchise CRUD
  const { mutateAsync: createFranchiseMutate } = useFranchiseControllerCreate();
  const { mutateAsync: updateFranchiseMutate } = useFranchiseControllerUpdate();
  const { mutate: deleteFranchiseMutate } = useFranchiseControllerDelete({
    mutation: {
      onSuccess: (_, variables) => {
        setFranchises((prev) => prev.filter((f) => f.id !== variables.id));
        notify.info('Đã xóa franchise.');
      },
      onError: (err) => notify.error(parseApiError(err, 'Không thể xóa franchise.')),
    },
  });

  const handleLookupFranchise = async (id: string) => {
    if (!id.trim()) return;
    setIsSearchingFranchise(true);
    try {
      const res = await franchiseControllerGetFranchise(id.trim());
      const f = res?.data;
      if (f) {
        const item: AdminFranchiseItem = {
          id: f.id,
          name: f.name,
          animeIds: f.anime ?? [],
        };
        setFranchises((prev) => {
          const exists = prev.some((x) => x.id === item.id);
          return exists
            ? prev.map((x) => (x.id === item.id ? item : x))
            : [item, ...prev];
        });
        notify.success(`Đã tải franchise "${f.name}"!`);
      }
    } catch (err) {
      notify.error(parseApiError(err, 'Không tìm thấy franchise với ID này.'));
    } finally {
      setIsSearchingFranchise(false);
    }
  };

  const handleCreateFranchise = async (
    name: string,
    description: string,
    animeIds: string[]
  ) => {
    try {
      const res = await createFranchiseMutate({
        data: {
          name: name.trim(),
          description: (description.trim() || null) as unknown as CreateFranchiseDtoDescription,
          anime: animeIds,
        },
      });
      const created = res?.data;
      if (created) {
        setFranchises((prev) => [
          {
            id: created.id,
            name: created.name,
            description: description.trim(),
            animeIds: created.anime ?? animeIds,
          },
          ...prev,
        ]);
      }
      notify.success(`Đã tạo franchise "${name}"!`);
      return true;
    } catch (err) {
      notify.error(parseApiError(err, 'Không thể tạo franchise.'));
      return false;
    }
  };

  const handleUpdateFranchise = async (
    id: string,
    name: string,
    description: string,
    animeIds: string[]
  ) => {
    try {
      const res = await updateFranchiseMutate({
        id,
        data: {
          name: name.trim(),
          description: (description.trim() || null) as unknown as UpdateFranchiseDtoDescription,
          anime: animeIds,
        },
      });
      const updated = res?.data;
      setFranchises((prev) =>
        prev.map((f) =>
          f.id === id
            ? {
                id,
                name: updated?.name || name.trim(),
                description: description.trim(),
                animeIds: updated?.anime ?? animeIds,
              }
            : f
        )
      );
      notify.success(`Đã cập nhật franchise "${name}"!`);
      return true;
    } catch (err) {
      notify.error(parseApiError(err, 'Không thể cập nhật franchise.'));
      return false;
    }
  };

  const handleDeleteFranchise = (id: string) => {
    deleteFranchiseMutate({ id });
  };

  // 7. RBAC: Roles/Permissions (seed/migrate) + Assign Multiple Roles to Account
  const { mutateAsync: updateAccountRoleMutate, isPending: isAssigningRole } =
    useAccountControllerUpdateRoleAccount();

  const handleAssignUserRole = async (userId: string, roleIds: string[]) => {
    const trimmedUserId = userId.trim();
    if (!trimmedUserId || roleIds.length === 0) return false;
    try {
      await updateAccountRoleMutate({
        id: trimmedUserId,
        data: { roleIds },
      });
      notify.success('Đã cập nhật danh sách vai trò cho tài khoản!');
      return true;
    } catch (err) {
      notify.error(parseApiError(err, 'Không thể gán vai trò cho tài khoản.'));
      return false;
    }
  };

  // 8. API Gateway Health Check
  const checkGatewayHealth = useCallback(async () => {
    setIsCheckingHealth(true);
    const start = performance.now();
    try {
      const [healthRes, readyRes, versionRes] = await Promise.all([
        customInstance<any>({ url: '/api/v1/health', method: 'GET' }),
        customInstance<any>({ url: '/api/v1/health/ready', method: 'GET' }),
        customInstance<any>({ url: '/api/v1/version', method: 'GET' }),
      ]);
      const latencyMs = Math.round(performance.now() - start);
      const h = healthRes?.data ?? healthRes;
      const r = readyRes?.data ?? readyRes;
      const v = versionRes?.data ?? versionRes;

      setGatewayHealth({
        status: h?.status || 'ok',
        service: h?.service || 'api-gateway',
        version: v?.version || '1.0.0',
        readyStatus: r?.status || 'ready',
        checkedAt: h?.timestamp || new Date().toISOString(),
        latencyMs,
        isReachable: true,
      });
    } catch {
      const latencyMs = Math.round(performance.now() - start);
      setGatewayHealth({
        status: 'offline',
        service: 'api-gateway',
        version: '—',
        readyStatus: 'unavailable',
        checkedAt: new Date().toISOString(),
        latencyMs,
        isReachable: false,
      });
    } finally {
      setIsCheckingHealth(false);
    }
  }, []);

  useEffect(() => {
    if (activeTab === 'system' && !gatewayHealth) {
      checkGatewayHealth();
    }
  }, [activeTab, gatewayHealth, checkGatewayHealth]);

  return {
    activeTab,
    setActiveTab,
    stats,
    // Animes
    animes: filteredAnimes,
    allAnimes: animes,
    totalAnimeCount: stats.totalAnimes,
    isLoadingAnimes,
    isSavingAnime: isCreatingAnime || isUpdatingAnime,
    animeSearch,
    setAnimeSearch,
    animeFormatFilter,
    setAnimeFormatFilter,
    isAnimeModalOpen,
    setIsAnimeModalOpen,
    editingAnime,
    handleOpenAddAnime,
    handleOpenEditAnime,
    handleSaveAnime,
    handleDeleteAnime,
    handleUploadMediaFile,
    isUploadingMedia,
    // Episodes
    episodes: filteredEpisodes,
    totalEpisodeCount: stats.totalEpisodes,
    isLoadingEpisodes,
    isSavingEpisode: isCreatingEpisode || isUpdatingEpisode,
    selectedEpisodeAnimeId,
    setSelectedEpisodeAnimeId,
    episodeSearch,
    setEpisodeSearch,
    isEpisodeModalOpen,
    setIsEpisodeModalOpen,
    editingEpisode,
    handleOpenAddEpisode,
    handleOpenEditEpisode,
    handleSaveEpisode,
    handleDeleteEpisode,
    // Categories
    categories,
    isLoadingCategories,
    handleCreateCategory,
    handleUpdateCategory,
    handleDeleteCategory,
    // Franchises
    franchises,
    isSearchingFranchise,
    handleLookupFranchise,
    handleCreateFranchise,
    handleUpdateFranchise,
    handleDeleteFranchise,
    // RBAC (Roles & Permissions)
    roles,
    permissions,
    isLoadingRbac: isLoadingRoles || isLoadingPermissions,
    rbacError: rolesError || permissionsError ? parseApiError(rolesError || permissionsError) : null,
    isAssigningRole,
    handleAssignUserRole,
    // System Health
    gatewayHealth,
    isCheckingHealth,
    checkGatewayHealth,
  };
}
