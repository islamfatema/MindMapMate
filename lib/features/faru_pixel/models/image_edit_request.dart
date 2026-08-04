import 'dart:io';

enum EditType {
  generate,
  dress,
  hairstyle,
  makeup,
  lipstick,
  eyelashes,
  eyebrows,
  skin,
  background,
  accessories,
  removeObject,
  replaceObject,
  addText,
  removeBackground,
  upscale,
  restore,
}

class ImageEditRequest {
  final File? image;

  final EditType editType;

  final String prompt;

  final bool preserveIdentity;

  final bool preservePose;

  final bool preserveLighting;

  final bool preserveExpression;

  final bool preserveSkinTone;

  const ImageEditRequest({
    this.image,
    required this.editType,
    required this.prompt,
    this.preserveIdentity = true,
    this.preservePose = true,
    this.preserveLighting = true,
    this.preserveExpression = true,
    this.preserveSkinTone = true,
  });
}
