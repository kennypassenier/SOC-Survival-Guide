#region hash-prepare
# Drie mappen met elk een bestand; file1 en file2 krijgen dezelfde inhoud
mkdir hash1 hash2 hash3
touch hash1/file1 hash2/file2 hash3/file3
echo "moo" > hash1/file1
echo "moo" > hash2/file2
echo "woof" > hash3/file3
cat hash1/file1
#endregion hash-prepare

#region hash-dgst
# MD5 en SHA-256 met de digest-functie van OpenSSL
openssl dgst -md5 hash1/file1
openssl dgst -md5 hash2/file2
# Hernoemen verandert de hash niet
mv hash1/file1 hash1/happypuppy.exe
openssl dgst -md5 hash1/happypuppy.exe
openssl dgst -sha256 hash1/happypuppy.exe
openssl dgst -sha256 hash3/file3
#endregion hash-dgst

#region hash-avalanche
# Groot bestand, hash, één spatie toevoegen, opnieuw hashen: de hash is volledig anders
base64 /dev/urandom | head -c 1M > abigfile.txt
openssl dgst -sha256 abigfile.txt
echo " " >> abigfile.txt
openssl dgst -sha256 abigfile.txt
#endregion hash-avalanche
