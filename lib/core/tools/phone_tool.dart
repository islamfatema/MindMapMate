import 'tool.dart';
import 'tool_type.dart';

class PhoneTool extends Tool {
  const PhoneTool();

  @override
  ToolType get type => ToolType.phone;

  @override
  String get name => "Phone";

  @override
  Future<bool> isAvailable() async {
    return true;
  }

  @override
  Future<String> execute(Map<String, dynamic> params) async {
    final contact = params["contact"] ?? "Unknown";

    // TODO:
    // Connect Android/iOS phone dialer here.

    return "📞 Calling $contact...";
  }
}
