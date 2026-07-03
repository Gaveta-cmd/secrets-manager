from Crypto.Cipher import AES
from Crypto.Random import get_random_bytes
import hashlib


def derive_key(master_key: str) -> bytes:
    return hashlib.sha256(master_key.encode()).digest()


def encrypt_secret(plaintext: str, master_key: str) -> tuple[bytes, bytes, bytes]:
    key = derive_key(master_key)
    iv = get_random_bytes(12)
    cipher = AES.new(key, AES.MODE_GCM, nonce=iv)
    ciphertext, tag = cipher.encrypt_and_digest(plaintext.encode("utf-8"))
    return ciphertext, iv, tag


def decrypt_secret(ciphertext: bytes, iv: bytes, tag: bytes, master_key: str) -> str:
    key = derive_key(master_key)
    cipher = AES.new(key, AES.MODE_GCM, nonce=iv)
    plaintext = cipher.decrypt_and_verify(ciphertext, tag)
    return plaintext.decode("utf-8")
