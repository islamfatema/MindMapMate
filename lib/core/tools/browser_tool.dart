import 'package:url_launcher/url_launcher.dart';

import 'tool.dart';
import 'tool_type.dart';

class BrowserTool extends Tool {
  const BrowserTool();

  @override
  ToolType get type => ToolType.browser;

  @override
  String get name => "Browser";

  @override
  Future<bool> isAvailable() async {
    return true;
  }

  @override
  Future<String> execute(Map<String, dynamic> params) async {
    final url = params["url"]?.toString() ?? "";

    if (url.isEmpty) {
      return "No URL provided.";
    }

    final uri = Uri.parse(url);

    if (await canLaunchUrl(uri)) {
      await launchUrl(uri, mode: LaunchMode.externalApplication);

      return "🌐 Opening $url";
    }

    return "Unable to open $url";
  }
}
