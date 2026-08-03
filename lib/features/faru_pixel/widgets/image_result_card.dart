import 'package:flutter/material.dart';

class ImageResultCard extends StatelessWidget {
  final String? imageUrl;
  final VoidCallback? onDownload;
  final VoidCallback? onShare;
  final VoidCallback? onDelete;

  const ImageResultCard({
    super.key,
    this.imageUrl,
    this.onDownload,
    this.onShare,
    this.onDelete,
  });

  @override
  Widget build(BuildContext context) {
    return Container(
      decoration: BoxDecoration(
        color: const Color(0xff161B2F),
        borderRadius: BorderRadius.circular(18),
      ),
      child: ClipRRect(
        borderRadius: BorderRadius.circular(18),
        child: Stack(
          fit: StackFit.expand,
          children: [
            imageUrl == null
                ? const Center(
                    child: Icon(
                      Icons.image_outlined,
                      size: 60,
                      color: Colors.white38,
                    ),
                  )
                : Image.network(imageUrl!, fit: BoxFit.cover),

            Positioned(
              right: 8,
              top: 8,
              child: PopupMenuButton<String>(
                color: const Color(0xff1E293B),
                icon: const Icon(Icons.more_vert, color: Colors.white),
                onSelected: (value) {
                  switch (value) {
                    case "download":
                      onDownload?.call();
                      break;

                    case "share":
                      onShare?.call();
                      break;

                    case "delete":
                      onDelete?.call();
                      break;
                  }
                },
                itemBuilder: (context) => const [
                  PopupMenuItem(value: "download", child: Text("Download")),
                  PopupMenuItem(value: "share", child: Text("Share")),
                  PopupMenuItem(value: "delete", child: Text("Delete")),
                ],
              ),
            ),
          ],
        ),
      ),
    );
  }
}
