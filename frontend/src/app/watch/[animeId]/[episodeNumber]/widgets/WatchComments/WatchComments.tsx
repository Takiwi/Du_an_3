'use client';

import React from 'react';
import CommentSection from '@/app/widgets/CommentSection/CommentSection';

interface WatchCommentsProps {
  episodeId?: string;
}

export const WatchComments: React.FC<WatchCommentsProps> = ({ episodeId }) => {
  return <CommentSection episodeId={episodeId} />;
};
