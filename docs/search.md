# Billboard built-in search

Billboard will automatically generate a search index for your site. This index is used by frontend JavaScript to provide the full-text search feature.

## Features

- Small index file size
- Full text search with stemming and fuzzy word matching
- Word suggestions


## Index file format

The index file is a binary file that is generated once during the HTML generation process. Plugins for Billboard (such
as the texinfo plugin) are expected to implement an interface to output text as well as HTML. The text is analyzed to produce
the search index.

### Index version

The index file begins with a 16 byte UUID that identifies the version of the index format. All index formats currently defined use uint8 weights. Two versions are defined to distinguish between indexes that use uint16 documents IDs and 
those that use uint8 document IDs. Indexes with more than 65,535 documents are not supported.

- uint8 version: `575f0017-7ce7-4b6d-b4ee-10cc43d0a530`
- uint16 version: `177c7939-5ca2-4c0b-816e-ebd7d89cb7ac`

### Words

The first section of the index is the word list. Each word record consists of:
- The length of the word in bytes (1 byte) - uint8
- The word itself (variable length)
- The number of documents that contain the word (2 bytes) - uint16

The word list is used to power word suggestions and to determine the size of each term record.
