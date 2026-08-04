import '../models/image_edit_request.dart';
import '../models/image_edit_result.dart';
import '../services/image_edit_service.dart';

class FaruPixelController {
  final ImageEditService _service = ImageEditService();

  ImageEditRequest? currentRequest;

  Future<ImageEditResult> edit(ImageEditRequest request) async {
    currentRequest = request;

    return _service.edit(request);
  }
}
