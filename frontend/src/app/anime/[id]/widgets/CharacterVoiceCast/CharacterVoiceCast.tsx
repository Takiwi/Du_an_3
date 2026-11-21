"use client";

import React from "react";
import Image from "next/image";
import { Box, Grid, Typography, Stack, Avatar } from "@mui/material";
import { SectionHeader } from "@/components/ui";
import { CharacterDto } from "@/contracts/anime.contract";

interface CharacterVoiceCastProps {
  characters: CharacterDto[];
}

export default function CharacterVoiceCast({ characters }: CharacterVoiceCastProps) {
  return (
    <Box component="section" sx={{ mb: 6 }}>
      <SectionHeader title="Nhân Vật & Diễn Viên Lồng Tiếng (Seiyuu)" />

      <Grid container spacing={2}>
        {characters.map((char) => (
          <Grid key={char.id} size={{ xs: 12, sm: 6 }}>
            <Box
              sx={{
                p: 1.5,
                backgroundColor: "#141414",
                border: "1px solid #2A2A2A",
                borderRadius: "8px",
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
              }}
            >
              {/* Bên Trái: Nhân vật */}
              <Stack direction="row" spacing={1.5} sx={{ alignItems: "center" }}>
                <Avatar
                  src={char.imageUrl}
                  alt={char.name}
                  sx={{ width: 44, height: 44, border: "1px solid #2A2A2A" }}
                />
                <Box>
                  <Typography sx={{ fontWeight: 600, fontSize: "0.875rem", color: "#FFFFFF" }}>
                    {char.name}
                  </Typography>
                  <Typography sx={{ fontSize: "0.75rem", color: "#E5232F" }}>
                    {char.role === "MAIN" ? "Nhân vật chính" : "Nhân vật phụ"}
                  </Typography>
                </Box>
              </Stack>

              {/* Bên Phải: Diễn viên lồng tiếng */}
              <Stack direction="row" spacing={1.5} sx={{ alignItems: "center", textAlign: "right" }}>
                <Box>
                  <Typography sx={{ fontWeight: 600, fontSize: "0.875rem", color: "#CCCCCC" }}>
                    {char.voiceActor.name}
                  </Typography>
                  <Typography sx={{ fontSize: "0.75rem", color: "#6B6B6B" }}>
                    {char.voiceActor.language}
                  </Typography>
                </Box>
                <Avatar
                  src={char.voiceActor.imageUrl}
                  alt={char.voiceActor.name}
                  sx={{ width: 44, height: 44, border: "1px solid #2A2A2A" }}
                />
              </Stack>
            </Box>
          </Grid>
        ))}
      </Grid>
    </Box>
  );
}
