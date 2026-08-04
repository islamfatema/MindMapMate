import '../models/image_edit_request.dart';
import '../models/image_edit_result.dart';

abstract class ImageEditProvider {
  Future<ImageEditResult> editImage(ImageEditRequest request);
}
