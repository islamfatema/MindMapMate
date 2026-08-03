import 'permission_type.dart';

class PermissionManager {
  const PermissionManager();

  Future<bool> hasPermission(PermissionType permission) async {
    // TODO:
    // Connect permission_handler package.
    return true;
  }

  Future<bool> requestPermission(PermissionType permission) async {
    // TODO:
    // Request runtime permission.
    return true;
  }

  Future<bool> ensurePermission(PermissionType permission) async {
    if (await hasPermission(permission)) {
      return true;
    }

    return requestPermission(permission);
  }
}
