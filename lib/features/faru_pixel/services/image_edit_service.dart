import '../models/image_edit_request.dart';
import '../models/image_edit_result.dart';
import '../providers/flux_edit_provider.dart';
import '../providers/image_edit_provider.dart';

class ImageEditService {
  final ImageEditProvider _provider = FluxEditProvider();

  Future<ImageEditResult> edit(ImageEditRequest request) async {
    return _provider.editImage(request);
  }
}
