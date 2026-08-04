class ImageEditResult {
  final bool success;

  final String? imageBase64;

  final String? imageUrl;

  final String? error;

  const ImageEditResult({
    required this.success,
    this.imageBase64,
    this.imageUrl,
    this.error,
  });
}
